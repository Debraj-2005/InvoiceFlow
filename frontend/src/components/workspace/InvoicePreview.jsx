import { Lock, Sparkles } from 'lucide-react';
import FreelancerTemplate from '../templates/FreelancerTemplate';
import RetailTemplate from '../templates/RetailTemplate';
import AgencyTemplate from '../templates/AgencyTemplate';
import ConsultingTemplate from '../templates/ConsultingTemplate';
import GeneralServicesTemplate from '../templates/GeneralServicesTemplate';

const TEMPLATE_MAP = {
  freelancer: FreelancerTemplate,
  retail: RetailTemplate,
  agency: AgencyTemplate,
  consulting: ConsultingTemplate,
  'general-services': GeneralServicesTemplate,
};

export default function InvoicePreview({
  invoice,
  sender,
  loading,
  lockedTemplate,
  onClearLockedPreview,
  onUpgradePrompt,
}) {
  if (loading) {
    return (
      <section aria-label="Loading invoice preview">
        <div className="bg-white rounded-md border border-light-slate p-md md:p-xl shadow-md flex flex-col gap-lg">
          <div className="flex justify-between pb-md border-b border-light-slate">
            <div className="h-6 w-36 rounded-sm bg-light-slate/70 animate-pulse" />
            <div className="h-6 w-24 rounded-sm bg-light-slate/70 animate-pulse" />
          </div>
          <div className="h-16 w-48 rounded bg-light-slate/70 animate-pulse" />
          <div className="h-40 w-full rounded bg-light-slate/70 animate-pulse" />
        </div>
      </section>
    );
  }

  const TemplateComponent =
    TEMPLATE_MAP[invoice?.template] || FreelancerTemplate;

  return (
    <section
      aria-label="Live invoice preview"
      className="invoice-print-area xl:sticky xl:top-24 flex flex-col gap-sm"
    >
      {lockedTemplate && (
        <div
          role="status"
          className="no-print rounded-md bg-midnight-navy text-white p-md shadow-sm flex flex-wrap items-center justify-between gap-sm"
        >
          <div className="flex items-center gap-sm min-w-0">
            <span className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-white/10 text-cyan shrink-0">
              <Lock className="w-4 h-4" aria-hidden="true" />
            </span>
            <div className="min-w-0">
              <p className="font-label text-label-md text-white">
                {lockedTemplate.name} template preview (sample data)
              </p>
              <p className="font-body text-body-md text-brand-dark-muted">
                Upgrade to Pro to save invoices or download PDFs with this template.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-xs shrink-0">
            <button
              type="button"
              onClick={onClearLockedPreview}
              className="px-3 py-1.5 rounded bg-white/10 text-white hover:bg-white/20 font-label text-label-sm transition-colors"
            >
              Back to my invoice
            </button>
            <button
              type="button"
              onClick={() =>
                onUpgradePrompt?.({
                  code: 'TEMPLATE_LOCKED',
                  message: `The ${lockedTemplate.name} template requires a Pro or Advanced plan.`,
                })
              }
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-electric-blue text-white hover:bg-bright-blue font-label text-label-sm transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Unlock with Pro</span>
            </button>
          </div>
        </div>
      )}

      <article className="invoice-print-card bg-white rounded-md border border-light-slate p-md md:p-xl shadow-md">
        <TemplateComponent invoice={invoice} sender={sender} />
      </article>
    </section>
  );
}
