const express = require('express');
const authenticate = require('../middleware/authenticate');
const { createError } = require('../middleware/errorHandler');
const {
  PLANS,
  SUPPORTED_CURRENCIES,
  getEffectivePlan,
  getPlanRules,
  getUsageSummary,
} = require('../config/plans');
const { sanitizeUser } = require('./auth');

const router = express.Router();

function buildAccountPayload(user) {
  const effective = getEffectivePlan(user);
  const planRules = getPlanRules(effective.plan);
  const usage = getUsageSummary(user);

  return {
    success: true,
    user: sanitizeUser(user),
    plan: effective.plan,
    isPlanExpired: effective.isExpired,
    planExpiresAt: effective.planExpiresAt,
    usage,
    planRules,
    supportedCurrencies: SUPPORTED_CURRENCIES,
    allPlans: PLANS,
  };
}

// GET /api/account
router.get('/', authenticate, (req, res) => {
  res.status(200).json(buildAccountPayload(req.user));
});

// PATCH /api/account
router.patch('/', authenticate, async (req, res, next) => {
  try {
    const { name, country, defaultCurrency, signature } = req.body || {};
    const user = req.user;
    const effective = getEffectivePlan(user);
    const rules = getPlanRules(effective.plan);

    if (name !== undefined) {
      if (typeof name !== 'string' || !name.trim()) {
        return next(createError(400, 'VALIDATION_ERROR', 'Name cannot be empty'));
      }
      user.name = name.trim();
    }

    if (country !== undefined) {
      if (typeof country !== 'string' || !country.trim()) {
        return next(createError(400, 'VALIDATION_ERROR', 'Country cannot be empty'));
      }
      user.country = country.trim();
    }

    if (defaultCurrency !== undefined) {
      if (typeof defaultCurrency !== 'string') {
        return next(createError(400, 'VALIDATION_ERROR', 'Invalid currency'));
      }
      const normalizedCurrency = defaultCurrency.trim().toUpperCase();
      if (!SUPPORTED_CURRENCIES.includes(normalizedCurrency)) {
        return next(
          createError(
            400,
            'VALIDATION_ERROR',
            `Currency must be one of: ${SUPPORTED_CURRENCIES.join(', ')}`
          )
        );
      }
      user.defaultCurrency = normalizedCurrency;
    }

    if (signature !== undefined) {
      if (!signature || typeof signature !== 'object') {
        return next(createError(400, 'VALIDATION_ERROR', 'Invalid signature format'));
      }
      const { type, data } = signature;
      if (!['typed', 'drawn', 'image'].includes(type)) {
        return next(
          createError(400, 'VALIDATION_ERROR', 'Signature type must be typed, drawn, or image')
        );
      }
      if (!rules.allowedSignatureTypes.includes(type)) {
        return next(
          createError(
            403,
            'FEATURE_LOCKED',
            'Image signature upload requires a Pro or Advanced plan'
          )
        );
      }
      if (data !== undefined && typeof data !== 'string') {
        return next(createError(400, 'VALIDATION_ERROR', 'Signature data must be a string'));
      }
      user.signature = {
        type,
        data: data ?? '',
      };
    }

    await user.save();
    res.status(200).json(buildAccountPayload(user));
  } catch (error) {
    next(error);
  }
});

module.exports = router;
