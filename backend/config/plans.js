/**
 * Single source of truth for InvoiceFlow plans, limits, templates, and currencies.
 */

const SUPPORTED_CURRENCIES = [
  'INR',
  'USD',
  'PKR',
  'BDT',
  'EUR',
  'GBP',
  'AED',
  'CAD',
  'AUD',
];

const COUNTRY_DEFAULT_CURRENCY = {
  IN: 'INR',
  INDIA: 'INR',
  PK: 'PKR',
  PAKISTAN: 'PKR',
  BD: 'BDT',
  BANGLADESH: 'BDT',
  US: 'USD',
  'UNITED STATES': 'USD',
  USA: 'USD',
  GB: 'GBP',
  UK: 'GBP',
  'UNITED KINGDOM': 'GBP',
  AE: 'AED',
  UAE: 'AED',
  'UNITED ARAB EMIRATES': 'AED',
  CA: 'CAD',
  CANADA: 'CAD',
  AU: 'AUD',
  AUSTRALIA: 'AUD',
  DE: 'EUR',
  GERMANY: 'EUR',
  FR: 'EUR',
  FRANCE: 'EUR',
  NL: 'EUR',
  NETHERLANDS: 'EUR',
  EU: 'EUR',
};

const TEMPLATES = [
  { id: 'freelancer', name: 'Freelancer', minPlan: 'free' },
  { id: 'retail', name: 'Retail', minPlan: 'free' },
  { id: 'agency', name: 'Agency', minPlan: 'pro' },
  { id: 'consulting', name: 'Consulting', minPlan: 'pro' },
  { id: 'general-services', name: 'General Services', minPlan: 'pro' },
];

const PLANS = {
  free: {
    id: 'free',
    name: 'Free',
    maxInvoices: 2, // Lifetime limit; deleting invoices does not restore quota.
    allowedTemplates: ['freelancer', 'retail'],
    previewAllTemplates: true,
    allowedSignatureTypes: ['typed', 'drawn'],
    customization: 'basic',
    manualNote: true,
    aiNote: false,
    aiDailyLimit: 0,
    pricing: { USD: 0, INR: 0 },
  },
  pro: {
    id: 'pro',
    name: 'Pro',
    maxInvoices: null, // null means unlimited
    allowedTemplates: [
      'freelancer',
      'retail',
      'agency',
      'consulting',
      'general-services',
    ],
    previewAllTemplates: true,
    allowedSignatureTypes: ['typed', 'drawn', 'image'],
    customization: 'full',
    manualNote: true,
    aiNote: false,
    aiDailyLimit: 0,
    pricing: { USD: 5, INR: 500 },
  },
  advanced: {
    id: 'advanced',
    name: 'Advanced',
    maxInvoices: null,
    allowedTemplates: [
      'freelancer',
      'retail',
      'agency',
      'consulting',
      'general-services',
    ],
    previewAllTemplates: true,
    allowedSignatureTypes: ['typed', 'drawn', 'image'],
    customization: 'full',
    manualNote: true,
    aiNote: true,
    aiDailyLimit: 30,
    pricing: { USD: 8, INR: 800 },
  },
};

function getDefaultCurrencyForCountry(country) {
  if (!country || typeof country !== 'string') return 'USD';
  const normalized = country.trim().toUpperCase();
  return COUNTRY_DEFAULT_CURRENCY[normalized] || 'USD';
}

/**
 * Resolves the user's active plan, falling back to Free if a paid plan has expired.
 */
function getEffectivePlan(user) {
  const storedPlan = user?.plan && PLANS[user.plan] ? user.plan : 'free';
  const expiresAt = user?.planExpiresAt ? new Date(user.planExpiresAt) : null;
  const isExpired =
    storedPlan !== 'free' && expiresAt !== null && expiresAt <= new Date();

  return {
    plan: isExpired ? 'free' : storedPlan,
    storedPlan,
    isExpired,
    planExpiresAt: expiresAt,
  };
}

function getPlanRules(planId) {
  return PLANS[planId] || PLANS.free;
}

function getUsageSummary(user) {
  const { plan } = getEffectivePlan(user);
  const rules = getPlanRules(plan);
  const invoicesCreated = user?.invoicesCreated || 0;
  const maxInvoices = rules.maxInvoices;
  const remainingInvoices =
    maxInvoices === null ? null : Math.max(0, maxInvoices - invoicesCreated);

  return {
    invoicesCreated,
    maxInvoices,
    remainingInvoices,
  };
}

module.exports = {
  SUPPORTED_CURRENCIES,
  TEMPLATES,
  PLANS,
  getDefaultCurrencyForCountry,
  getEffectivePlan,
  getPlanRules,
  getUsageSummary,
};
