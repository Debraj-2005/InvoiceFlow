const CURRENCY_LOCALES = {
  INR: 'en-IN',
  USD: 'en-US',
  PKR: 'en-PK',
  BDT: 'en-BD',
  EUR: 'de-DE',
  GBP: 'en-GB',
  AED: 'en-AE',
  CAD: 'en-CA',
  AUD: 'en-AU',
};

export const CURRENCY_OPTIONS = [
  { code: 'INR', label: 'INR (₹)' },
  { code: 'USD', label: 'USD ($)' },
  { code: 'PKR', label: 'PKR (Rs)' },
  { code: 'BDT', label: 'BDT (৳)' },
  { code: 'EUR', label: 'EUR (€)' },
  { code: 'GBP', label: 'GBP (£)' },
  { code: 'AED', label: 'AED (د.إ)' },
  { code: 'CAD', label: 'CAD (CA$)' },
  { code: 'AUD', label: 'AUD (A$)' },
];

/**
 * Formats a numeric amount using the browser's built-in Intl.NumberFormat.
 */
export function formatCurrency(amount, currency = 'USD') {
  const code = (currency || 'USD').toUpperCase();
  const locale = CURRENCY_LOCALES[code] || 'en-US';
  const safeValue = Number.isFinite(Number(amount)) ? Number(amount) : 0;

  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: code,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safeValue);
  } catch {
    return `${code} ${safeValue.toFixed(2)}`;
  }
}

/**
 * Formats ISO/Date values as "MMM D, YYYY" (e.g. "Dec 8, 2026") for previews.
 */
export function formatDisplayDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

/**
 * Converts a Date or ISO string to YYYY-MM-DD for HTML <input type="date">.
 */
export function toDateInputValue(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

/**
 * Extracts 1-2 uppercase initials from a user's display name.
 */
export function getInitials(name) {
  if (!name || typeof name !== 'string') return 'IF';
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'IF';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
