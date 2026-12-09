import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Lock,
  Menu,
  ReceiptText,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import WorkspaceSidebar from '../components/layout/WorkspaceSidebar';
import StatusBadge from '../components/ui/StatusBadge';
import {
  CURRENCY_OPTIONS,
  formatCurrency,
  formatDisplayDate,
  getInitials,
} from '../utils/format';

const COUNTRY_OPTIONS = [
  { code: 'IN', label: 'India', currency: 'INR' },
  { code: 'PK', label: 'Pakistan', currency: 'PKR' },
  { code: 'BD', label: 'Bangladesh', currency: 'BDT' },
  { code: 'US', label: 'United States', currency: 'USD' },
  { code: 'GB', label: 'United Kingdom', currency: 'GBP' },
  { code: 'AE', label: 'United Arab Emirates', currency: 'AED' },
  { code: 'CA', label: 'Canada', currency: 'CAD' },
  { code: 'AU', label: 'Australia', currency: 'AUD' },
  { code: 'DE', label: 'Germany', currency: 'EUR' },
  { code: 'FR', label: 'France', currency: 'EUR' },
  { code: 'NL', label: 'Netherlands', currency: 'EUR' },
];

export default function Account() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [invoices, setInvoices] = useState([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);
  const [invoicesError, setInvoicesError] = useState('');

  const [accountData, setAccountData] = useState(null);
  const [accountLoading, setAccountLoading] = useState(true);
  const [accountError, setAccountError] = useState('');

  const [payments, setPayments] = useState([]);
  const [paymentsLoading, setPaymentsLoading] = useState(true);
  const [paymentsError, setPaymentsError] = useState('');

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editCountry, setEditCountry] = useState('IN');
  const [editCurrency, setEditCurrency] = useState('INR');
  const [editFieldError, setEditFieldError] = useState('');
  const [editSaveError, setEditSaveError] = useState('');
  const [editSavedNotice, setEditSavedNotice] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  const fetchInvoices = useCallback(async () => {
    setInvoicesLoading(true);
    setInvoicesError('');
    try {
      const response = await api.get('/api/invoices');
      setInvoices(response.data.invoices || []);
    } catch (error) {
      setInvoicesError(
        error.response?.data?.message || 'Could not load invoices.'
      );
    } finally {
      setInvoicesLoading(false);
    }
  }, []);

  const fetchAccount = useCallback(async () => {
    setAccountLoading(true);
    setAccountError('');
    try {
      const response = await api.get('/api/account');
      setAccountData(response.data);
      const u = response.data.user;
      setEditName(u?.name || '');
      setEditCountry(u?.country || 'IN');
      setEditCurrency(u?.defaultCurrency || 'USD');
    } catch (error) {
      setAccountError(
        error.response?.data?.message || 'Could not load account details.'
      );
    } finally {
      setAccountLoading(false);
    }
  }, []);

  const fetchPayments = useCallback(async () => {
    setPaymentsLoading(true);
    setPaymentsError('');
    try {
      const response = await api.get('/api/payments');
      setPayments(response.data.payments || []);
    } catch (error) {
      setPaymentsError(
        error.response?.data?.message || 'Could not load payment history.'
      );
    } finally {
      setPaymentsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
  }, [fetchInvoices]);

  useEffect(() => {
    fetchAccount();
    fetchPayments();
  }, [fetchAccount, fetchPayments, user?.plan]);

  const handleSidebarStatusChange = useCallback(async (invoiceId, nextStatus) => {
    try {
      const response = await api.patch(`/api/invoices/${invoiceId}/status`, {
        status: nextStatus,
      });
      const updated = response.data.invoice;
      setInvoices((prev) =>
        prev.map((inv) => (inv._id === updated._id ? updated : inv))
      );
    } catch {
      // Non-blocking in sidebar preview on Account page.
    }
  }, []);

  function startEditing() {
    const profile = accountData?.user || user;
    setEditName(profile?.name || '');
    setEditCountry(profile?.country || 'IN');
    setEditCurrency(profile?.defaultCurrency || 'USD');
    setEditFieldError('');
    setEditSaveError('');
    setEditSavedNotice(false);
    setEditing(true);
  }

  function handleCountryChange(nextCountry) {
    setEditCountry(nextCountry);
    const match = COUNTRY_OPTIONS.find((c) => c.code === nextCountry);
    if (match) {
      setEditCurrency(match.currency);
    }
  }

  async function handleSaveProfile(event) {
    event.preventDefault();
    setEditSaveError('');

    if (!editName.trim()) {
      setEditFieldError('Full name is required');
      return;
    }
    setEditFieldError('');

    setSavingProfile(true);
    try {
      const response = await api.patch('/api/account', {
        name: editName.trim(),
        country: editCountry,
        defaultCurrency: editCurrency,
      });
      setAccountData(response.data);
      await refreshUser();
      setEditing(false);
      setEditSavedNotice(true);
      setTimeout(() => setEditSavedNotice(false), 2500);
    } catch (error) {
      setEditSaveError(
        error.response?.data?.message || 'Could not update profile. Please try again.'
      );
    } finally {
      setSavingProfile(false);
    }
  }

  const profile = accountData?.user || user;
  const plan = accountData?.plan || profile?.plan || 'free';
  const rules = accountData?.planRules || {};
  const usage = accountData?.usage || {
    invoicesCreated: profile?.invoicesCreated ?? 0,
    maxInvoices: plan === 'free' ? 2 : null,
  };
  const initials = getInitials(profile?.name);
  const countryLabel =
    COUNTRY_OPTIONS.find(
      (c) =>
        c.code.toUpperCase() === String(profile?.country || '').toUpperCase() ||
        c.label.toUpperCase() === String(profile?.country || '').toUpperCase()
    )?.label ||
    profile?.country ||
    '—';

  const usagePercent =
    usage.maxInvoices === null || !usage.maxInvoices
      ? 100
      : Math.min(100, Math.round((usage.invoicesCreated / usage.maxInvoices) * 100));

  const checklist = [
    {
      label:
        usage.maxInvoices === null
          ? 'Unlimited invoices'
          : `${usage.maxInvoices} invoices (lifetime)`,
      included: true,
    },
    {
      label:
        (rules.allowedTemplates?.length || 2) >= 5
          ? 'All built-in templates'
          : `${rules.allowedTemplates?.length || 2} starter templates`,
      included: true,
    },
    {
      label: 'Typed & drawn signatures',
      included: true,
    },
    {
      label: 'Uploaded signature image (Pro)',
      included: Boolean(rules.allowedSignatureTypes?.includes('image')),
    },
    {
      label: 'All templates & full customization (Pro)',
      included: rules.customization === 'full',
    },
    {
      label: 'AI-written invoice notes (Advanced)',
      included: Boolean(rules.aiNote),
    },
  ];

  return (
    <div className="app-shell-grid bg-cool-white text-dark-navy">
      <WorkspaceSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
        invoices={invoices}
        loading={invoicesLoading}
        error={invoicesError}
        onRetry={fetchInvoices}
        activeInvoiceId={null}
        onSelectInvoice={(inv) => navigate(`/app?invoice=${inv._id}`)}
        onNewInvoice={() => navigate('/app')}
        onStatusChange={handleSidebarStatusChange}
        user={profile}
        onLogout={logout}
        activeRoute="account"
      />

      <div className="flex flex-col min-w-0 lg:col-start-2">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-light-slate px-md md:px-lg h-14 md:h-16 flex items-center justify-between gap-md">
          <div className="flex items-center gap-sm">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              aria-label="Open menu"
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded bg-white text-midnight-navy border border-light-slate hover:bg-cool-white shrink-0"
            >
              <Menu className="w-5 h-5" aria-hidden="true" />
            </button>

            <Link
              to="/app"
              className="inline-flex items-center gap-xs font-label text-label-md text-slate hover:text-midnight-navy transition-colors"
            >
              <ArrowLeft className="w-[18px] h-[18px]" aria-hidden="true" />
              <span>Back to workspace</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 p-md md:p-lg max-w-[min(100%,896px)] w-full mx-auto flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-headline-lg text-midnight-navy">
              Account settings
            </h1>
            <p className="font-body text-body-md text-on-draft-container">
              Manage your profile, subscription plan, and billing history.
            </p>
          </div>

          {accountError && (
            <div
              role="alert"
              className="rounded-md bg-light-error-container/50 border border-light-error/40 p-md flex flex-col sm:flex-row sm:items-center justify-between gap-sm"
            >
              <div className="flex items-center gap-sm font-body text-body-md text-light-on-error-container">
                <AlertCircle className="w-5 h-5 text-light-error shrink-0" aria-hidden="true" />
                <span>{accountError}</span>
              </div>
              <button
                type="button"
                onClick={fetchAccount}
                className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-md shrink-0"
              >
                Retry
              </button>
            </div>
          )}

          {/* Card 1: Profile */}
          <section
            aria-labelledby="profile-heading"
            className="bg-white rounded-md border border-light-slate p-md md:p-lg shadow-sm flex flex-col gap-lg"
          >
            <div className="flex flex-wrap items-center justify-between gap-md pb-md border-b border-light-slate">
              <div className="flex items-center gap-md">
                <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-midnight-navy text-white flex items-center justify-center font-headline text-title-md md:text-title-lg shrink-0">
                  {initials}
                </div>
                <div className="flex flex-col gap-xs">
                  <h2 id="profile-heading" className="font-title text-title-lg text-midnight-navy">
                    Profile
                  </h2>
                  <p className="font-body text-body-md text-slate">
                    Personal and default billing details
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-sm">
                {editSavedNotice && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                    <Check className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Updated</span>
                  </span>
                )}

                {!accountLoading && (
                  <button
                    type="button"
                    onClick={editing ? () => setEditing(false) : startEditing}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors font-label text-label-lg"
                  >
                    {editing ? 'Cancel' : 'Edit'}
                  </button>
                )}
              </div>
            </div>

            {accountLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-md" aria-label="Loading profile">
                {[0, 1, 2, 3].map((i) => (
                  <div key={i} className="flex flex-col gap-xs">
                    <div className="h-3 w-20 rounded-sm bg-light-slate animate-pulse" />
                    <div className="h-5 w-40 rounded-sm bg-cool-white animate-pulse" />
                  </div>
                ))}
              </div>
            ) : editing ? (
              <form onSubmit={handleSaveProfile} noValidate className="flex flex-col gap-md">
                {editSaveError && (
                  <div
                    role="alert"
                    className="rounded bg-light-error-container/50 border border-light-error/40 p-sm flex items-center gap-sm font-label text-label-sm text-light-on-error-container"
                  >
                    <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
                    <span>{editSaveError}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Full name
                    </span>
                    <input
                      type="text"
                      value={editName}
                      onChange={(e) => {
                        setEditName(e.target.value);
                        if (editFieldError) setEditFieldError('');
                      }}
                      aria-invalid={Boolean(editFieldError)}
                      className={`w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border focus:outline-none focus:ring-2 ${
                        editFieldError
                          ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                          : 'border-light-slate focus:border-electric-blue focus:ring-electric-blue/20'
                      }`}
                    />
                    {editFieldError && (
                      <span role="alert" className="font-label text-label-sm text-light-error">
                        {editFieldError}
                      </span>
                    )}
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Email (read-only)
                    </span>
                    <input
                      type="email"
                      value={profile?.email || ''}
                      disabled
                      className="w-full px-3 py-2 rounded bg-cool-white text-body-md text-on-draft-container border border-light-slate cursor-not-allowed"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Country
                    </span>
                    <select
                      value={editCountry}
                      onChange={(e) => handleCountryChange(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                    >
                      {COUNTRY_OPTIONS.map((item) => (
                        <option key={item.code} value={item.code}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Default currency
                    </span>
                    <select
                      value={editCurrency}
                      onChange={(e) => setEditCurrency(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                    >
                      {CURRENCY_OPTIONS.map((cur) => (
                        <option key={cur.code} value={cur.code}>
                          {cur.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-sm pt-xs">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    disabled={savingProfile}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-lg"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={savingProfile}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 font-label text-label-lg shadow-sm"
                  >
                    {savingProfile ? 'Saving...' : 'Save changes'}
                  </button>
                </div>
              </form>
            ) : (
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-slate uppercase">Full name</dt>
                  <dd className="font-body text-body-md text-dark-navy font-medium">
                    {profile?.name || '—'}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-slate uppercase">Email</dt>
                  <dd className="font-body text-body-md text-dark-navy font-medium break-all">
                    {profile?.email || '—'}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-slate uppercase">Country</dt>
                  <dd className="font-body text-body-md text-dark-navy font-medium">
                    {countryLabel}
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-slate uppercase">
                    Default currency
                  </dt>
                  <dd className="font-mono text-mono-md text-dark-navy">
                    {profile?.defaultCurrency || 'USD'}
                  </dd>
                </div>
              </dl>
            )}
          </section>

          {/* Card 2: Current Plan & Usage */}
          <section
            aria-labelledby="plan-heading"
            className="bg-white rounded-md border border-light-slate p-md md:p-lg shadow-sm flex flex-col gap-lg"
          >
            <div className="flex flex-wrap items-start justify-between gap-md pb-md border-b border-light-slate">
              <div className="flex flex-col gap-xs">
                <div className="flex items-center gap-sm">
                  <h2 id="plan-heading" className="font-title text-title-lg text-midnight-navy">
                    Current plan
                  </h2>
                  <span
                    role="status"
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-sm font-label text-label-sm uppercase ${
                      plan === 'free'
                        ? 'bg-draft-container text-on-draft-container border border-light-slate'
                        : 'bg-light-primary-container text-light-on-primary-container'
                    }`}
                  >
                    {plan}
                  </span>
                </div>
                <p className="font-body text-body-md text-slate">
                  {accountData?.isPlanExpired
                    ? 'Previous paid plan expired — Free rules active'
                    : accountData?.planExpiresAt
                    ? `Active until ${formatDisplayDate(accountData.planExpiresAt)}`
                    : 'Free forever · Upgrade anytime'}
                </p>
              </div>

              <Link
                to="/app/plans"
                className="w-full sm:w-auto inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
              >
                {plan === 'free' ? 'Upgrade' : 'Change plan'}
              </Link>
            </div>

            {/* Usage Bar */}
            <div className="flex flex-col gap-xs">
              <div className="flex items-center justify-between gap-sm">
                <span className="font-label text-label-md text-midnight-navy">
                  Invoice usage
                </span>
                <span className="font-label text-label-md text-slate tabular-nums">
                  {usage.maxInvoices === null
                    ? `${usage.invoicesCreated} created (Unlimited)`
                    : `${usage.invoicesCreated} of ${usage.maxInvoices} invoices used`}
                </span>
              </div>
              <div className="w-full h-2.5 rounded-full bg-cool-white border border-light-slate overflow-hidden">
                <div
                  className="h-full rounded-full bg-electric-blue transition-all"
                  style={{ width: `${usagePercent}%` }}
                />
              </div>
            </div>

            {/* Plan Checklist */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm pt-xs">
              {checklist.map((item) => (
                <div
                  key={item.label}
                  className={`flex items-center gap-sm font-body text-body-md ${
                    item.included ? 'text-dark-navy' : 'text-slate'
                  }`}
                >
                  {item.included ? (
                    <CheckCircle2
                      className="w-[18px] h-[18px] text-electric-blue shrink-0"
                      aria-hidden="true"
                    />
                  ) : (
                    <Lock
                      className="w-[18px] h-[18px] text-slate shrink-0"
                      aria-hidden="true"
                    />
                  )}
                  <span>{item.label}</span>
                </div>
              ))}
            </div>
          </section>

          {/* Card 3: Payment History */}
          <section
            aria-labelledby="history-heading"
            className="bg-white rounded-md border border-light-slate shadow-sm overflow-hidden"
          >
            <div className="p-md md:p-lg pb-md border-b border-light-slate">
              <h2 id="history-heading" className="font-title text-title-lg text-midnight-navy">
                Payment history
              </h2>
            </div>

            {paymentsLoading ? (
              <div className="p-md md:p-lg flex flex-col gap-sm" aria-label="Loading payment history">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between gap-md py-sm border-b last:border-b-0 border-light-slate"
                  >
                    <div className="h-4 w-28 rounded-sm bg-light-slate animate-pulse" />
                    <div className="h-4 w-20 rounded-sm bg-cool-white animate-pulse" />
                    <div className="h-5 w-14 rounded-full bg-light-slate animate-pulse" />
                  </div>
                ))}
              </div>
            ) : paymentsError ? (
              <div
                role="alert"
                className="m-md rounded bg-light-error-container/50 border border-light-error/40 p-md flex flex-col sm:flex-row sm:items-center justify-between gap-sm"
              >
                <div className="flex items-center gap-sm font-body text-body-md text-light-on-error-container">
                  <AlertCircle className="w-5 h-5 text-light-error shrink-0" aria-hidden="true" />
                  <span>{paymentsError}</span>
                </div>
                <button
                  type="button"
                  onClick={fetchPayments}
                  className="w-full sm:w-auto inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-md"
                >
                  Retry
                </button>
              </div>
            ) : payments.length === 0 ? (
              <div className="py-xl px-md text-center flex flex-col items-center gap-sm">
                <span className="w-10 h-10 rounded-full bg-cool-white text-on-draft-container flex items-center justify-center">
                  <ReceiptText className="w-5 h-5" aria-hidden="true" />
                </span>
                <h3 className="font-title text-title-md text-midnight-navy">
                  No payments yet
                </h3>
                <p className="font-body text-body-md text-on-draft-container max-w-sm">
                  You&apos;re currently on the {plan} plan. Payments will appear here
                  after upgrading.
                </p>
                <Link
                  to="/app/plans"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-md mt-xs"
                >
                  View plans
                </Link>
              </div>
            ) : (
              <>
                {/* Mobile Stacked List */}
                <div className="sm:hidden divide-y divide-light-slate px-md">
                  {payments.map((payment) => (
                    <div
                      key={payment._id}
                      className="py-sm flex items-center justify-between gap-sm"
                    >
                      <div>
                        <span className="font-body text-body-md text-dark-navy capitalize block">
                          {payment.plan} Plan
                        </span>
                        <span className="font-label text-label-sm text-slate">
                          {formatDisplayDate(payment.createdAt)}
                        </span>
                      </div>
                      <div className="flex items-center gap-sm">
                        <span className="font-mono text-mono-md text-dark-navy tabular-nums">
                          {formatCurrency(payment.amount, payment.currency)}
                        </span>
                        <StatusBadge
                          status={payment.status}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Tablet / Desktop Table */}
                <div className="hidden sm:block overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-cool-white border-b border-light-slate">
                        <th className="py-sm px-lg font-label text-label-sm text-on-draft-container uppercase">
                          Date
                        </th>
                        <th className="py-sm px-lg font-label text-label-sm text-on-draft-container uppercase">
                          Plan
                        </th>
                        <th className="py-sm px-lg font-label text-label-sm text-on-draft-container uppercase">
                          Amount
                        </th>
                        <th className="py-sm px-lg font-label text-label-sm text-on-draft-container uppercase">
                          Status
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-light-slate">
                      {payments.map((payment) => (
                        <tr key={payment._id}>
                          <td className="py-md px-lg font-body text-body-md text-dark-navy">
                            {formatDisplayDate(payment.createdAt)}
                          </td>
                          <td className="py-md px-lg font-body text-body-md text-dark-navy capitalize">
                            {payment.plan} Plan
                          </td>
                          <td className="py-md px-lg font-mono text-mono-md text-dark-navy tabular-nums">
                            {formatCurrency(payment.amount, payment.currency)}
                          </td>
                          <td className="py-md px-lg">
                            <StatusBadge
                              status={payment.status === 'paid' ? 'paid' : 'draft'}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </section>
        </main>
      </div>
    </div>
  );
}
