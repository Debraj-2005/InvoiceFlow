import { Check, Sparkles, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const CODE_TITLES = {
  LIMIT_REACHED: "You've used your 2 free invoices",
  TEMPLATE_LOCKED: 'Unlock all invoice templates',
  FEATURE_LOCKED: 'Unlock Pro & AI features',
};

/**
 * Upgrade pop-up matching Stitch (invoiceflow_upgrade_modal), opened automatically
 * by the axios interceptor on 403 LIMIT_REACHED, TEMPLATE_LOCKED, or FEATURE_LOCKED.
 * Routes the user to /app/plans with the chosen plan preselected for Razorpay checkout.
 */
export default function UpgradeModal() {
  const { planPrompt, dismissPlanPrompt } = useAuth();
  const navigate = useNavigate();

  if (!planPrompt) {
    return null;
  }

  const title = CODE_TITLES[planPrompt.code] || 'Upgrade your plan';

  function handleSelectPlan(planId) {
    dismissPlanPrompt();
    navigate(`/app/plans?plan=${planId}`);
  }

  return (
    <div
      className="no-print fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-md md:p-lg overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="upgrade-modal-title"
    >
      <div className="modal-enter bg-white rounded-md border border-light-slate shadow-xl max-w-[min(100%,672px)] w-full p-lg md:p-xl flex flex-col gap-lg my-auto">
        {/* Modal Header */}
        <div className="flex items-start justify-between gap-md">
          <div className="flex flex-col gap-xs">
            <h2
              id="upgrade-modal-title"
              className="font-headline text-headline-md md:text-headline-lg text-midnight-navy"
            >
              {title}
            </h2>
            <p className="font-body text-body-md text-slate">
              {planPrompt.message ||
                "Your existing drafts and PDFs stay right where they are. Upgrade whenever you're ready to send more invoices and unlock Pro templates."}
            </p>
          </div>

          <button
            type="button"
            onClick={dismissPlanPrompt}
            aria-label="Close upgrade dialog"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-white text-slate border border-light-slate hover:text-midnight-navy hover:border-light-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue shrink-0 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Two Plan Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-md items-stretch">
          {/* Pro Plan */}
          <article className="bg-cool-white rounded-md border border-electric-blue p-lg flex flex-col justify-between gap-lg h-full">
            <div className="flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <h3 className="font-title text-title-lg text-midnight-navy">Pro</h3>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm">
                  Most popular
                </span>
              </div>

              <div className="flex items-center gap-xs">
                <span className="font-headline text-headline-lg text-midnight-navy tabular-nums">
                  $5
                </span>
                <span className="font-body text-body-md text-on-draft-container">
                  /month
                </span>
              </div>

              <ul className="flex flex-col gap-sm pt-sm border-t border-light-slate">
                <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                  <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                  <span>Unlimited invoices</span>
                </li>
                <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                  <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                  <span>All 5 industry templates</span>
                </li>
                <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                  <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                  <span>Signature image upload</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlan('pro')}
              className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
            >
              Upgrade to Pro
            </button>
          </article>

          {/* Advanced Plan */}
          <article className="bg-cool-white rounded-md border border-light-slate p-lg flex flex-col justify-between gap-lg h-full">
            <div className="flex flex-col gap-md">
              <div className="flex items-center justify-between gap-sm">
                <h3 className="font-title text-title-lg text-midnight-navy">
                  Advanced
                </h3>
                <span
                  role="status"
                  className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan text-midnight-navy"
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span className="font-label text-label-sm uppercase">AI</span>
                </span>
              </div>

              <div className="flex items-center gap-xs">
                <span className="font-headline text-headline-lg text-midnight-navy tabular-nums">
                  $8
                </span>
                <span className="font-body text-body-md text-on-draft-container">
                  /month
                </span>
              </div>

              <ul className="flex flex-col gap-sm pt-sm border-t border-light-slate">
                <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                  <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                  <span>Everything in Pro</span>
                </li>
                <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                  <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                  <span>AI-drafted invoice notes</span>
                </li>
                <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                  <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                  <span>Up to 30 AI drafts/day</span>
                </li>
              </ul>
            </div>

            <button
              type="button"
              onClick={() => handleSelectPlan('advanced')}
              className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
            >
              Upgrade to Advanced
            </button>
          </article>
        </div>

        {/* Footer Links */}
        <div className="flex flex-wrap items-center justify-center gap-lg pt-xs">
          <Link
            to="/app/plans"
            onClick={dismissPlanPrompt}
            className="font-label text-label-md text-electric-blue hover:text-bright-blue transition-colors"
          >
            Compare plans
          </Link>
          <button
            type="button"
            onClick={dismissPlanPrompt}
            className="font-label text-label-lg text-slate hover:text-midnight-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded px-sm py-xs transition-colors"
          >
            Maybe later
          </button>
        </div>
      </div>
    </div>
  );
}
