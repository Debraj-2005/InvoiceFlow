import { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Info,
  Lock,
  Menu,
  Sparkles,
} from 'lucide-react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import WorkspaceSidebar from '../components/layout/WorkspaceSidebar';
import { formatCurrency } from '../utils/format';
import { loadRazorpayCheckout } from '../utils/razorpay';

export default function Plans() {
  const { user, logout, refreshUser } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialPlan =
    searchParams.get('plan') === 'advanced' ? 'advanced' : 'pro';

  const [selectedPlan, setSelectedPlan] = useState(initialPlan);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [invoices, setInvoices] = useState([]);
  const [invoicesLoading, setInvoicesLoading] = useState(true);
  const [invoicesError, setInvoicesError] = useState('');

  const [planMeta, setPlanMeta] = useState(null);
  const [upgrading, setUpgrading] = useState(false);
  const [upgradeError, setUpgradeError] = useState('');
  const [upgradedPayment, setUpgradedPayment] = useState(null);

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

  const fetchPlanMeta = useCallback(async () => {
    try {
      const response = await api.get('/api/plans/me');
      setPlanMeta(response.data);
    } catch {
      // Fallback defaults render safely if /api/plans/me fails.
    }
  }, []);

  useEffect(() => {
    fetchInvoices();
    fetchPlanMeta();
  }, [fetchInvoices, fetchPlanMeta]);

  useEffect(() => {
    const paramPlan = searchParams.get('plan');
    if (paramPlan === 'pro' || paramPlan === 'advanced') {
      setSelectedPlan(paramPlan);
    }
  }, [searchParams]);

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
      // Non-blocking in sidebar on Plans page.
    }
  }, []);

  async function handleRazorpayCheckout() {
    setUpgradeError('');
    setUpgrading(true);

    try {
      const orderRes = await api.post('/api/payments/create-order', {
        plan: selectedPlan,
      });
      const order = orderRes.data;

      const Razorpay = await loadRazorpayCheckout();
      const label = selectedPlan === 'advanced' ? 'Advanced' : 'Pro';

      const rzp = new Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: 'InvoiceFlow',
        description: `InvoiceFlow ${label} (30-day plan)`,
        order_id: order.orderId,
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
        },
        theme: {
          color: '#0067D6',
        },
        modal: {
          ondismiss: () => {
            setUpgrading(false);
          },
        },
        handler: async (paymentResponse) => {
          try {
            const verifyRes = await api.post('/api/payments/verify', {
              razorpay_order_id: paymentResponse.razorpay_order_id,
              razorpay_payment_id: paymentResponse.razorpay_payment_id,
              razorpay_signature: paymentResponse.razorpay_signature,
              plan: selectedPlan,
            });
            setUpgradedPayment(verifyRes.data.payment);
            await Promise.all([refreshUser(), fetchPlanMeta()]);
          } catch (verifyErr) {
            setUpgradeError(
              verifyErr.response?.data?.message ||
                'Payment verification failed. Your plan was not changed.'
            );
          } finally {
            setUpgrading(false);
          }
        },
      });

      rzp.on('payment.failed', (failedEvent) => {
        const msg =
          failedEvent?.error?.description ||
          'Payment was not completed. Please try again.';
        setUpgradeError(msg);
        setUpgrading(false);
      });

      rzp.open();
    } catch (error) {
      setUpgradeError(
        error.response?.data?.message ||
          error.message ||
          'Could not start Razorpay checkout.'
      );
      setUpgrading(false);
    }
  }

  const activeUserPlan = planMeta?.plan || user?.plan || 'free';
  const razorpayConfigured = planMeta?.razorpayConfigured ?? true;
  const displayCurrency = user?.defaultCurrency === 'INR' ? 'INR' : 'USD';
  const allPlans = planMeta?.allPlans || {
    free: { pricing: { USD: 0, INR: 0 } },
    pro: { pricing: { USD: 5, INR: 500 } },
    advanced: { pricing: { USD: 8, INR: 800 } },
  };

  const selectedAmount =
    allPlans[selectedPlan]?.pricing?.[displayCurrency] ??
    (selectedPlan === 'advanced' ? 8 : 5);
  const selectedLabel = selectedPlan === 'advanced' ? 'Advanced' : 'Pro';
  const alreadyOnSelected =
    activeUserPlan === selectedPlan && !planMeta?.isExpired;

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
        user={user}
        onLogout={logout}
        activeRoute="plans"
      />

      <div className="flex flex-col min-w-0 lg:col-start-2">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-20 bg-white border-b border-light-slate px-md md:px-lg min-h-14 md:min-h-16 py-xs flex flex-wrap items-center justify-between gap-sm">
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

          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-draft-container text-on-draft-container border border-light-slate font-label text-label-sm">
            Razorpay Test Mode
          </span>
        </header>

        <main className="flex-1 p-md md:p-lg max-w-[min(100%,1280px)] w-full mx-auto flex flex-col gap-xl">
          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-headline-lg text-midnight-navy">
              Plans &amp; checkout
            </h1>
            <p className="font-body text-body-lg text-on-draft-container">
              Compare plans and upgrade your workspace to unlock unlimited invoices, all 5
              templates, signature uploads, and AI notes.
            </p>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-12 gap-lg items-start">
            {/* Left: Plan Comparison Table */}
            <section
              aria-label="Plan comparison"
              className="xl:col-span-8 bg-white rounded-md border border-light-slate shadow-sm overflow-hidden"
            >
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-light-slate bg-cool-white">
                      <th className="py-md px-md font-label text-label-md text-midnight-navy">
                        Feature
                      </th>
                      <th className="py-md px-md font-label text-label-md text-midnight-navy">
                        <div className="flex flex-col gap-xs">
                          <div className="flex items-center gap-xs">
                            <span>Free</span>
                            {activeUserPlan === 'free' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-draft-container text-on-draft-container font-label text-label-sm">
                                Current
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-mono-md text-on-draft-container tabular-nums">
                            {formatCurrency(0, displayCurrency)}/mo
                          </span>
                        </div>
                      </th>
                      <th
                        className={`py-md px-md font-label text-label-md text-midnight-navy ${
                          selectedPlan === 'pro' ? 'bg-light-primary-container/30' : ''
                        }`}
                      >
                        <div className="flex flex-col gap-xs">
                          <div className="flex items-center gap-xs">
                            <span>Pro</span>
                            {selectedPlan === 'pro' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                                Selected
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-mono-md text-electric-blue tabular-nums">
                            {formatCurrency(
                              allPlans.pro?.pricing?.[displayCurrency] ?? 5,
                              displayCurrency
                            )}
                            /mo
                          </span>
                        </div>
                      </th>
                      <th
                        className={`py-md px-md font-label text-label-md text-midnight-navy ${
                          selectedPlan === 'advanced'
                            ? 'bg-light-primary-container/30'
                            : ''
                        }`}
                      >
                        <div className="flex flex-col gap-xs">
                          <div className="flex items-center gap-xs">
                            <span>Advanced</span>
                            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-cyan text-midnight-navy font-label text-label-sm uppercase">
                              <Sparkles className="w-3 h-3" aria-hidden="true" />
                              <span>AI</span>
                            </span>
                            {selectedPlan === 'advanced' && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                                Selected
                              </span>
                            )}
                          </div>
                          <span className="font-mono text-mono-md text-on-draft-container tabular-nums">
                            {formatCurrency(
                              allPlans.advanced?.pricing?.[displayCurrency] ?? 8,
                              displayCurrency
                            )}
                            /mo
                          </span>
                        </div>
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-light-slate">
                    <tr>
                      <td className="py-md px-md font-label text-label-md text-midnight-navy">
                        Invoices
                      </td>
                      <td className="py-md px-md font-body text-body-md text-slate">
                        2 lifetime
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'pro' ? 'bg-light-primary-container/15' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>Unlimited</span>
                        </span>
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'advanced'
                            ? 'bg-light-primary-container/15'
                            : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>Unlimited</span>
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className="py-md px-md font-label text-label-md text-midnight-navy">
                        Templates
                      </td>
                      <td className="py-md px-md font-body text-body-md text-slate">
                        2 templates
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'pro' ? 'bg-light-primary-container/15' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>All 5 templates</span>
                        </span>
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'advanced'
                            ? 'bg-light-primary-container/15'
                            : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>All 5 templates</span>
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className="py-md px-md font-label text-label-md text-midnight-navy">
                        Signature types
                      </td>
                      <td className="py-md px-md font-body text-body-md text-slate">
                        Typed &amp; Draw
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'pro' ? 'bg-light-primary-container/15' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>Typed, Draw &amp; Upload</span>
                        </span>
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'advanced'
                            ? 'bg-light-primary-container/15'
                            : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>Typed, Draw &amp; Upload</span>
                        </span>
                      </td>
                    </tr>

                    <tr>
                      <td className="py-md px-md font-label text-label-md text-midnight-navy">
                        AI notes
                      </td>
                      <td className="py-md px-md font-body text-body-md text-slate">
                        <span className="inline-flex items-center gap-xs">
                          <Lock className="w-[18px] h-[18px] text-slate shrink-0" aria-hidden="true" />
                          <span>Locked</span>
                        </span>
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-slate ${
                          selectedPlan === 'pro' ? 'bg-light-primary-container/15' : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <Lock className="w-[18px] h-[18px] text-slate shrink-0" aria-hidden="true" />
                          <span>Locked</span>
                        </span>
                      </td>
                      <td
                        className={`py-md px-md font-body text-body-md text-dark-navy ${
                          selectedPlan === 'advanced'
                            ? 'bg-light-primary-container/15'
                            : ''
                        }`}
                      >
                        <span className="inline-flex items-center gap-xs">
                          <CheckCircle2 className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                          <span>Included (30/day)</span>
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Plan Selection Row */}
              <div className="p-md bg-cool-white border-t border-light-slate flex flex-wrap items-center justify-between gap-sm">
                <span className="font-body text-body-md text-on-draft-container">
                  Choose a plan to update your checkout summary:
                </span>
                <div className="flex flex-wrap items-center gap-sm">
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan('pro');
                      setUpgradedPayment(null);
                      setUpgradeError('');
                    }}
                    className={`px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                      selectedPlan === 'pro'
                        ? 'bg-electric-blue text-white'
                        : 'bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40'
                    }`}
                  >
                    Select Pro (
                    {formatCurrency(
                      allPlans.pro?.pricing?.[displayCurrency] ?? 5,
                      displayCurrency
                    )}
                    /mo)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedPlan('advanced');
                      setUpgradedPayment(null);
                      setUpgradeError('');
                    }}
                    className={`px-3 py-1.5 rounded font-label text-label-md transition-colors ${
                      selectedPlan === 'advanced'
                        ? 'bg-electric-blue text-white'
                        : 'bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40'
                    }`}
                  >
                    Select Advanced (
                    {formatCurrency(
                      allPlans.advanced?.pricing?.[displayCurrency] ?? 8,
                      displayCurrency
                    )}
                    /mo)
                  </button>
                </div>
              </div>
            </section>

            {/* Right: Order Summary & Razorpay Test Checkout */}
            <section
              aria-label="Order summary"
              className="xl:col-span-4 bg-white rounded-md border border-light-slate p-lg shadow-md flex flex-col gap-lg"
            >
              <div className="flex items-center justify-between gap-sm pb-sm border-b border-light-slate">
                <h2 className="font-title text-title-lg text-midnight-navy">
                  Order summary
                </h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-draft-container text-on-draft-container font-label text-label-sm">
                  Test mode
                </span>
              </div>

              {upgradedPayment ? (
                <div className="flex flex-col items-center text-center gap-md py-md">
                  <div className="w-12 h-12 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                    <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
                  </div>
                  <div className="flex flex-col gap-xs">
                    <h3 className="font-headline text-headline-md text-midnight-navy">
                      Payment verified — {selectedLabel} active
                    </h3>
                    <p className="font-body text-body-md text-slate">
                      Unlimited invoices and {selectedLabel} entitlements are active
                      immediately—no re-login needed.
                    </p>
                    {upgradedPayment.providerPaymentId && (
                      <p className="font-mono text-label-sm text-on-draft-container pt-xs">
                        Ref: {upgradedPayment.providerPaymentId}
                      </p>
                    )}
                  </div>

                  <div className="w-full flex flex-col gap-sm pt-xs">
                    <Link
                      to="/app"
                      className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue font-label text-label-lg shadow-sm"
                    >
                      Back to workspace
                    </Link>
                    <Link
                      to="/app/account"
                      className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-lg"
                    >
                      View account &amp; payment history
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col gap-md">
                  <div className="rounded bg-cool-white border border-light-slate p-md flex flex-col gap-sm">
                    <div className="flex items-center justify-between gap-sm">
                      <span className="font-title text-title-md text-midnight-navy">
                        InvoiceFlow {selectedLabel}
                      </span>
                      <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
                        {formatCurrency(selectedAmount, displayCurrency)} / mo
                      </span>
                    </div>
                    <p className="font-body text-body-md text-on-draft-container">
                      30-day access · Verified via Razorpay
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-sm border-t border-light-slate">
                    <span className="font-title text-title-md text-midnight-navy">
                      Total due today
                    </span>
                    <span className="font-headline text-headline-md text-midnight-navy tabular-nums">
                      {formatCurrency(selectedAmount, displayCurrency)}
                    </span>
                  </div>

                  <div className="rounded bg-cool-white border border-light-slate p-sm flex items-start gap-sm">
                    <Info className="w-4 h-4 text-electric-blue shrink-0 mt-0.5" aria-hidden="true" />
                    <span className="font-body text-body-md text-on-draft-container">
                      Razorpay Test Mode: use Razorpay test payment details in the
                      checkout window. No real money is charged.
                    </span>
                  </div>

                  {upgradeError && (
                    <div
                      role="alert"
                      className="rounded bg-light-error-container/50 border border-light-error/40 p-sm flex items-center gap-sm font-label text-label-sm text-light-on-error-container"
                    >
                      <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
                      <span>{upgradeError}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={handleRazorpayCheckout}
                    disabled={upgrading || !razorpayConfigured || alreadyOnSelected}
                    className="w-full inline-flex items-center justify-center gap-xs px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
                  >
                    <CreditCard className="w-[18px] h-[18px]" aria-hidden="true" />
                    <span>
                      {alreadyOnSelected
                        ? `Current plan: ${selectedLabel}`
                        : upgrading
                        ? 'Opening checkout...'
                        : `Pay ${formatCurrency(selectedAmount, displayCurrency)} with Razorpay`}
                    </span>
                  </button>

                  {!razorpayConfigured && (
                    <p className="font-label text-label-sm text-light-error text-center">
                      Razorpay test keys are missing in backend/.env (RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET).
                    </p>
                  )}
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
}
