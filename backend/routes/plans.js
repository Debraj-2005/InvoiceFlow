const express = require('express');
const authenticate = require('../middleware/authenticate');
const {
  PLANS,
  TEMPLATES,
  SUPPORTED_CURRENCIES,
  getEffectivePlan,
  getPlanRules,
  getUsageSummary,
} = require('../config/plans');

const router = express.Router();

// GET /api/plans/me — single source of truth for the logged-in user's plan rules
router.get('/me', authenticate, (req, res) => {
  const effective = getEffectivePlan(req.user);
  const rules = getPlanRules(effective.plan);
  const usage = getUsageSummary(req.user);

  res.status(200).json({
    success: true,
    plan: effective.plan,
    storedPlan: effective.storedPlan,
    isExpired: effective.isExpired,
    planExpiresAt: effective.planExpiresAt,
    rules,
    usage,
    templates: TEMPLATES,
    supportedCurrencies: SUPPORTED_CURRENCIES,
    allPlans: PLANS,
    demoMode: process.env.DEMO_MODE === 'true',
    razorpayConfigured: Boolean(
      (process.env.RAZORPAY_KEY_ID || '').trim() &&
        (process.env.RAZORPAY_KEY_SECRET || '').trim()
    ),
  });
});

module.exports = router;
