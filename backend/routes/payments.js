const crypto = require('crypto');
const express = require('express');
const Razorpay = require('razorpay');
const Payment = require('../models/Payment');
const authenticate = require('../middleware/authenticate');
const { createError } = require('../middleware/errorHandler');
const { PLANS } = require('../config/plans');
const { sanitizeUser } = require('./auth');

const router = express.Router();

router.use(authenticate);

function getRazorpayCredentials() {
  const keyId = (process.env.RAZORPAY_KEY_ID || '').trim();
  const keySecret = (process.env.RAZORPAY_KEY_SECRET || '').trim();
  return { keyId, keySecret };
}

function getRazorpayClient() {
  const { keyId, keySecret } = getRazorpayCredentials();
  if (!keyId || !keySecret) {
    return null;
  }
  return {
    keyId,
    keySecret,
    client: new Razorpay({
      key_id: keyId,
      key_secret: keySecret,
    }),
  };
}

// GET /api/payments — List logged-in user's completed/failed payment history, newest first
router.get('/', async (req, res, next) => {
  try {
    const payments = await Payment.find({
      user: req.user._id,
      status: { $in: ['paid', 'failed'] },
    }).sort({
      createdAt: -1,
    });
    res.status(200).json({
      success: true,
      payments,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments/create-order — Create a Razorpay order for Pro or Advanced
router.post('/create-order', async (req, res, next) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return next(
        createError(
          503,
          'PAYMENT_UNAVAILABLE',
          'Razorpay test keys are not configured on the server.'
        )
      );
    }

    const rawPlan = req.body?.plan;
    const planId = typeof rawPlan === 'string' ? rawPlan.trim().toLowerCase() : '';
    if (!['pro', 'advanced'].includes(planId)) {
      return next(
        createError(400, 'VALIDATION_ERROR', 'Plan must be pro or advanced')
      );
    }

    const planConfig = PLANS[planId];
    const currency = req.user.defaultCurrency === 'INR' ? 'INR' : 'USD';
    const amount = planConfig.pricing[currency] ?? planConfig.pricing.USD;
    const amountInSubunits = Math.round(amount * 100);
    const receipt = `invf_${Date.now()}_${String(req.user._id).slice(-6)}`;

    let order;
    try {
      order = await rzp.client.orders.create({
        amount: amountInSubunits,
        currency,
        receipt,
        notes: {
          userId: String(req.user._id),
          plan: planId,
        },
      });
    } catch (rzpError) {
      const msg =
        rzpError?.error?.description ||
        'Could not create Razorpay order. Please check your Razorpay test configuration.';
      return res.status(502).json({
        success: false,
        code: 'PAYMENT_PROVIDER_ERROR',
        message: msg,
      });
    }

    const mode = rzp.keyId.startsWith('rzp_live_') ? 'live' : 'test';

    await Payment.create({
      user: req.user._id,
      plan: planId,
      amount,
      currency,
      status: 'created',
      providerOrderId: order.id,
      providerPaymentId: '',
      mode,
    });

    res.status(201).json({
      success: true,
      orderId: order.id,
      amount: order.amount,
      displayAmount: amount,
      currency: order.currency,
      keyId: rzp.keyId,
      plan: planId,
      mode,
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments/verify — Verify Razorpay signature on the backend before activating plan
router.post('/verify', async (req, res, next) => {
  try {
    const rzp = getRazorpayClient();
    if (!rzp) {
      return next(
        createError(
          503,
          'PAYMENT_UNAVAILABLE',
          'Razorpay test keys are not configured on the server.'
        )
      );
    }

    const {
      razorpay_order_id: orderId,
      razorpay_payment_id: paymentId,
      razorpay_signature: signature,
    } = req.body || {};

    if (
      typeof orderId !== 'string' ||
      !orderId.trim() ||
      typeof paymentId !== 'string' ||
      !paymentId.trim() ||
      typeof signature !== 'string' ||
      !signature.trim()
    ) {
      return next(
        createError(
          400,
          'VALIDATION_ERROR',
          'Missing Razorpay payment verification fields.'
        )
      );
    }

    const cleanOrderId = orderId.trim();
    const cleanPaymentId = paymentId.trim();
    const cleanSignature = signature.trim();

    const paymentRecord = await Payment.findOne({
      user: req.user._id,
      providerOrderId: cleanOrderId,
    });

    if (!paymentRecord) {
      return next(
        createError(404, 'NOT_FOUND', 'Matching payment order was not found.')
      );
    }

    const expectedSignature = crypto
      .createHmac('sha256', rzp.keySecret)
      .update(`${cleanOrderId}|${cleanPaymentId}`)
      .digest('hex');

    const sigBuffer = Buffer.from(cleanSignature, 'utf8');
    const expectedBuffer = Buffer.from(expectedSignature, 'utf8');
    const isValid =
      sigBuffer.length === expectedBuffer.length &&
      crypto.timingSafeEqual(sigBuffer, expectedBuffer);

    if (!isValid) {
      if (paymentRecord.status === 'created') {
        paymentRecord.status = 'failed';
        await paymentRecord.save();
      }
      return next(
        createError(
          400,
          'VALIDATION_ERROR',
          'Payment signature verification failed.'
        )
      );
    }

    // Activate the plan locked on the verified order record (never trust client-sent plan changes).
    if (paymentRecord.status !== 'paid') {
      paymentRecord.status = 'paid';
      paymentRecord.providerPaymentId = cleanPaymentId;
      await paymentRecord.save();
    }

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    req.user.plan = paymentRecord.plan;
    req.user.planExpiresAt = expiresAt;
    await req.user.save();

    res.status(200).json({
      success: true,
      payment: paymentRecord,
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    next(error);
  }
});

// POST /api/payments/demo-upgrade — Instant demo plan upgrade when DEMO_MODE=true
router.post('/demo-upgrade', async (req, res, next) => {
  try {
    if (process.env.DEMO_MODE !== 'true') {
      return next(
        createError(
          403,
          'FEATURE_LOCKED',
          'Demo upgrades are disabled when DEMO_MODE is not enabled'
        )
      );
    }

    const rawPlan = req.body?.plan;
    const planId = typeof rawPlan === 'string' ? rawPlan.trim().toLowerCase() : '';
    if (!['pro', 'advanced'].includes(planId)) {
      return next(
        createError(400, 'VALIDATION_ERROR', 'Plan must be pro or advanced')
      );
    }

    const planConfig = PLANS[planId];
    const currency = req.user.defaultCurrency === 'INR' ? 'INR' : 'USD';
    const amount = planConfig.pricing[currency] ?? planConfig.pricing.USD;

    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    const stamp = Date.now();

    req.user.plan = planId;
    req.user.planExpiresAt = expiresAt;
    await req.user.save();

    const payment = await Payment.create({
      user: req.user._id,
      plan: planId,
      amount,
      currency,
      status: 'paid',
      providerOrderId: `demo_order_${stamp}`,
      providerPaymentId: `demo_pay_${stamp}`,
      mode: 'demo',
    });

    res.status(200).json({
      success: true,
      payment,
      user: sanitizeUser(req.user),
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
