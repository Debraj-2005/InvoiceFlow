const express = require('express');
const mongoose = require('mongoose');

const Invoice = require('../models/Invoice');
const User = require('../models/User');
const authenticate = require('../middleware/authenticate');
const {
  checkInvoiceLimit,
  checkTemplateAllowed,
  checkSignatureAllowed,
} = require('../middleware/enforcePlan');
const { createError } = require('../middleware/errorHandler');
const {
  SUPPORTED_CURRENCIES,
  getEffectivePlan,
  getPlanRules,
} = require('../config/plans');

const router = express.Router();

const VALID_STATUSES = ['draft', 'published', 'paid'];

function roundCurrency(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

/**
 * Validates line items and computes subtotal, taxAmount, and total on the server.
 */
function parseAndCalculateTotals(itemsInput, taxPercentInput = 0, discountInput = 0) {
  if (!Array.isArray(itemsInput)) {
    throw createError(400, 'VALIDATION_ERROR', 'Line items must be an array');
  }

  const items = itemsInput.map((item, index) => {
    if (!item || typeof item !== 'object') {
      throw createError(400, 'VALIDATION_ERROR', `Line item ${index + 1} is invalid`);
    }

    const description =
      typeof item.description === 'string' ? item.description.trim() : '';
    const quantity = Number(item.quantity);
    const unitPrice = Number(item.unitPrice);

    if (!description) {
      throw createError(
        400,
        'VALIDATION_ERROR',
        `Line item ${index + 1} requires a description`
      );
    }
    if (!Number.isFinite(quantity) || quantity < 0) {
      throw createError(
        400,
        'VALIDATION_ERROR',
        `Line item ${index + 1} quantity must be a non-negative number`
      );
    }
    if (!Number.isFinite(unitPrice) || unitPrice < 0) {
      throw createError(
        400,
        'VALIDATION_ERROR',
        `Line item ${index + 1} unit price must be a non-negative number`
      );
    }

    return { description, quantity, unitPrice };
  });

  const taxPercent = Number(taxPercentInput);
  if (!Number.isFinite(taxPercent) || taxPercent < 0 || taxPercent > 100) {
    throw createError(400, 'VALIDATION_ERROR', 'Tax percent must be between 0 and 100');
  }

  const discount = Number(discountInput);
  if (!Number.isFinite(discount) || discount < 0) {
    throw createError(400, 'VALIDATION_ERROR', 'Discount must be a non-negative number');
  }

  const rawSubtotal = items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  const subtotal = roundCurrency(rawSubtotal);
  const taxAmount = roundCurrency(subtotal * (taxPercent / 100));
  const total = roundCurrency(Math.max(0, subtotal + taxAmount - discount));

  return { items, taxPercent, discount, subtotal, taxAmount, total };
}

function parseDateValue(value, fieldName) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw createError(400, 'VALIDATION_ERROR', `Invalid ${fieldName}`);
  }
  return date;
}

function parseClient(clientInput) {
  if (!clientInput || typeof clientInput !== 'object') {
    throw createError(400, 'VALIDATION_ERROR', 'Client details are required');
  }
  const name = typeof clientInput.name === 'string' ? clientInput.name.trim() : '';
  if (!name) {
    throw createError(400, 'VALIDATION_ERROR', 'Client name is required');
  }
  return {
    name,
    email: typeof clientInput.email === 'string' ? clientInput.email.trim().toLowerCase() : '',
    address: typeof clientInput.address === 'string' ? clientInput.address.trim() : '',
  };
}

function parseCurrency(currencyInput, fallbackCurrency) {
  if (currencyInput === undefined) {
    return fallbackCurrency || 'USD';
  }
  if (typeof currencyInput !== 'string') {
    throw createError(400, 'VALIDATION_ERROR', 'Invalid currency');
  }
  const code = currencyInput.trim().toUpperCase();
  if (!SUPPORTED_CURRENCIES.includes(code)) {
    throw createError(
      400,
      'VALIDATION_ERROR',
      `Currency must be one of: ${SUPPORTED_CURRENCIES.join(', ')}`
    );
  }
  return code;
}

function parseCustomization(customizationInput) {
  if (!customizationInput || typeof customizationInput !== 'object') {
    return { accentColor: '#0067D6', font: 'Plus Jakarta Sans' };
  }
  return {
    accentColor:
      typeof customizationInput.accentColor === 'string' && customizationInput.accentColor.trim()
        ? customizationInput.accentColor.trim()
        : '#0067D6',
    font:
      typeof customizationInput.font === 'string' && customizationInput.font.trim()
        ? customizationInput.font.trim()
        : 'Plus Jakarta Sans',
  };
}

// All invoice routes require a valid JWT.
router.use(authenticate);

// POST /api/invoices — Create a new invoice (enforces plan limit & template/signature rules)
router.post(
  '/',
  checkInvoiceLimit,
  checkTemplateAllowed,
  checkSignatureAllowed,
  async (req, res, next) => {
    let incrementedUserId = null;

    try {
      const body = req.body || {};
      const client = parseClient(body.client);
      const issueDate = body.issueDate
        ? parseDateValue(body.issueDate, 'issueDate')
        : new Date();
      const dueDate = body.dueDate ? parseDateValue(body.dueDate, 'dueDate') : null;

      const status =
        typeof body.status === 'string' ? body.status.trim().toLowerCase() : 'draft';
      if (!VALID_STATUSES.includes(status)) {
        return next(
          createError(400, 'VALIDATION_ERROR', 'Status must be draft, published, or paid')
        );
      }

      const totals = parseAndCalculateTotals(
        body.items ?? [],
        body.taxPercent ?? 0,
        body.discount ?? 0
      );
      const currency = parseCurrency(body.currency, req.user.defaultCurrency);
      const customization = parseCustomization(body.customization);
      const notes = typeof body.notes === 'string' ? body.notes.trim() : '';

      const signature = body.signature
        ? { type: body.signature.type, data: body.signature.data || '' }
        : {
            type: req.user.signature?.type || 'typed',
            data: req.user.signature?.data || req.user.name || '',
          };

      // Atomically reserve the next lifetime invoice number while enforcing the Free limit.
      const effective = getEffectivePlan(req.user);
      const rules = getPlanRules(effective.plan);
      const limitFilter =
        rules.maxInvoices === null
          ? { _id: req.user._id }
          : { _id: req.user._id, invoicesCreated: { $lt: rules.maxInvoices } };

      const updatedUser = await User.findOneAndUpdate(
        limitFilter,
        { $inc: { invoicesCreated: 1 } },
        { new: true }
      );

      if (!updatedUser) {
        return next(
          createError(
            403,
            'LIMIT_REACHED',
            `You have reached the ${rules.name} plan limit of ${rules.maxInvoices} invoices. Upgrade to create more.`
          )
        );
      }
      incrementedUserId = updatedUser._id;

      const invoiceNo = `INV-${String(updatedUser.invoicesCreated).padStart(4, '0')}`;

      const invoice = await Invoice.create({
        user: req.user._id,
        invoiceNo,
        status,
        client,
        issueDate,
        dueDate,
        items: totals.items,
        taxPercent: totals.taxPercent,
        discount: totals.discount,
        subtotal: totals.subtotal,
        taxAmount: totals.taxAmount,
        total: totals.total,
        currency,
        template: req.validatedTemplate,
        customization,
        notes,
        aiGenerated: Boolean(body.aiGenerated),
        signature,
      });

      res.status(201).json({
        success: true,
        invoice,
        invoicesCreated: updatedUser.invoicesCreated,
      });
    } catch (error) {
      // Roll back the lifetime counter only if invoice persistence failed after incrementing.
      if (incrementedUserId) {
        await User.findByIdAndUpdate(incrementedUserId, {
          $inc: { invoicesCreated: -1 },
        }).catch(() => {});
      }
      next(error);
    }
  }
);

// GET /api/invoices — List logged-in user's invoices, newest first
router.get('/', async (req, res, next) => {
  try {
    const invoices = await Invoice.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      invoices,
    });
  } catch (error) {
    next(error);
  }
});

// GET /api/invoices/:id — Get one invoice owned by the logged-in user
router.get('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
    }

    const invoice = await Invoice.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!invoice) {
      return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
    }

    res.status(200).json({
      success: true,
      invoice,
    });
  } catch (error) {
    next(error);
  }
});

// PATCH /api/invoices/:id — Edit invoice fields and recalculate totals on the server
router.patch(
  '/:id',
  checkTemplateAllowed,
  checkSignatureAllowed,
  async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
      }

      const invoice = await Invoice.findOne({
        _id: req.params.id,
        user: req.user._id,
      });

      if (!invoice) {
        return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
      }

      const body = req.body || {};

      if (body.client !== undefined) {
        invoice.client = parseClient(body.client);
      }

      if (body.issueDate !== undefined) {
        invoice.issueDate = parseDateValue(body.issueDate, 'issueDate');
      }

      if (body.dueDate !== undefined) {
        invoice.dueDate = body.dueDate ? parseDateValue(body.dueDate, 'dueDate') : null;
      }

      if (body.status !== undefined) {
        const status =
          typeof body.status === 'string' ? body.status.trim().toLowerCase() : '';
        if (!VALID_STATUSES.includes(status)) {
          return next(
            createError(400, 'VALIDATION_ERROR', 'Status must be draft, published, or paid')
          );
        }
        invoice.status = status;
      }

      if (body.currency !== undefined) {
        invoice.currency = parseCurrency(body.currency, invoice.currency);
      }

      if (req.validatedTemplate !== undefined) {
        invoice.template = req.validatedTemplate;
      }

      if (body.customization !== undefined) {
        invoice.customization = parseCustomization(body.customization);
      }

      if (body.notes !== undefined) {
        if (typeof body.notes !== 'string') {
          return next(createError(400, 'VALIDATION_ERROR', 'Notes must be a string'));
        }
        invoice.notes = body.notes.trim();
      }

      if (body.aiGenerated !== undefined) {
        invoice.aiGenerated = Boolean(body.aiGenerated);
      }

      if (body.signature !== undefined) {
        invoice.signature = {
          type: body.signature.type,
          data: body.signature.data || '',
        };
      }

      if (
        body.items !== undefined ||
        body.taxPercent !== undefined ||
        body.discount !== undefined
      ) {
        const totals = parseAndCalculateTotals(
          body.items !== undefined ? body.items : invoice.items,
          body.taxPercent !== undefined ? body.taxPercent : invoice.taxPercent,
          body.discount !== undefined ? body.discount : invoice.discount
        );

        invoice.items = totals.items;
        invoice.taxPercent = totals.taxPercent;
        invoice.discount = totals.discount;
        invoice.subtotal = totals.subtotal;
        invoice.taxAmount = totals.taxAmount;
        invoice.total = totals.total;
      }

      await invoice.save();

      res.status(200).json({
        success: true,
        invoice,
      });
    } catch (error) {
      next(error);
    }
  }
);

// PATCH /api/invoices/:id/status — Update only the invoice status
router.patch('/:id/status', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
    }

    const rawStatus = req.body?.status;
    const status = typeof rawStatus === 'string' ? rawStatus.trim().toLowerCase() : '';
    if (!VALID_STATUSES.includes(status)) {
      return next(
        createError(400, 'VALIDATION_ERROR', 'Status must be draft, published, or paid')
      );
    }

    const invoice = await Invoice.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      { status },
      { new: true }
    );

    if (!invoice) {
      return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
    }

    res.status(200).json({
      success: true,
      invoice,
    });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/invoices/:id — Delete own invoice without reducing lifetime invoicesCreated
router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
    }

    const deleted = await Invoice.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!deleted) {
      return next(createError(404, 'NOT_FOUND', 'Invoice not found'));
    }

    res.status(200).json({
      success: true,
      message: 'Invoice deleted',
      id: deleted._id,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
module.exports.parseAndCalculateTotals = parseAndCalculateTotals;
