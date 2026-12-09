const { TEMPLATES, getEffectivePlan, getPlanRules } = require('../config/plans');
const { createError } = require('./errorHandler');

const VALID_TEMPLATE_IDS = new Set(TEMPLATES.map((t) => t.id));

/**
 * Ensures the user has not exceeded their lifetime invoice limit (e.g. 2 on Free).
 */
function checkInvoiceLimit(req, res, next) {
  const effective = getEffectivePlan(req.user);
  const rules = getPlanRules(effective.plan);

  if (rules.maxInvoices !== null && req.user.invoicesCreated >= rules.maxInvoices) {
    return next(
      createError(
        403,
        'LIMIT_REACHED',
        `You have reached the ${rules.name} plan limit of ${rules.maxInvoices} invoices. Upgrade to create more.`
      )
    );
  }

  req.effectivePlan = effective.plan;
  req.planRules = rules;
  next();
}

/**
 * Validates that the requested template exists and is unlocked for the user's effective plan.
 */
function checkTemplateAllowed(req, res, next) {
  const rawTemplate = req.body?.template;

  // On partial updates (PATCH), skip when template is not being changed.
  if (rawTemplate === undefined && req.method === 'PATCH') {
    return next();
  }

  const templateId =
    typeof rawTemplate === 'string' && rawTemplate.trim()
      ? rawTemplate.trim().toLowerCase()
      : 'freelancer';

  if (!VALID_TEMPLATE_IDS.has(templateId)) {
    return next(createError(400, 'VALIDATION_ERROR', 'Invalid invoice template'));
  }

  const effective = getEffectivePlan(req.user);
  const rules = getPlanRules(effective.plan);

  if (!rules.allowedTemplates.includes(templateId)) {
    return next(
      createError(
        403,
        'TEMPLATE_LOCKED',
        'This template requires a Pro or Advanced plan'
      )
    );
  }

  req.validatedTemplate = templateId;
  next();
}

/**
 * Validates that the requested signature type is unlocked for the user's effective plan.
 */
function checkSignatureAllowed(req, res, next) {
  const signature = req.body?.signature;
  if (signature === undefined) {
    return next();
  }

  if (!signature || typeof signature !== 'object') {
    return next(createError(400, 'VALIDATION_ERROR', 'Invalid signature format'));
  }

  const { type, data } = signature;
  if (!['typed', 'drawn', 'image'].includes(type)) {
    return next(
      createError(400, 'VALIDATION_ERROR', 'Signature type must be typed, drawn, or image')
    );
  }

  const effective = getEffectivePlan(req.user);
  const rules = getPlanRules(effective.plan);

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

  next();
}

module.exports = {
  checkInvoiceLimit,
  checkTemplateAllowed,
  checkSignatureAllowed,
};
