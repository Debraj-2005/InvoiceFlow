import { CheckCircle2 } from 'lucide-react';

const STATUS_STYLES = {
  draft: {
    label: 'Draft',
    classes: 'bg-draft-container text-on-draft-container',
  },
  published: {
    label: 'Published',
    classes: 'bg-light-primary-container text-light-on-primary-container',
  },
  paid: {
    label: 'Paid',
    classes: 'bg-success-container text-on-success-container',
  },
  failed: {
    label: 'Failed',
    classes: 'bg-light-error-container text-light-on-error-container',
  },
  created: {
    label: 'Pending',
    classes: 'bg-draft-container text-on-draft-container',
  },
};

export default function StatusBadge({ status = 'draft' }) {
  const normalized = String(status).toLowerCase();
  const config = STATUS_STYLES[normalized] || STATUS_STYLES.draft;

  return (
    <span
      role="status"
      className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full font-label text-label-sm shrink-0 ${config.classes}`}
    >
      {normalized === 'paid' && (
        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
      )}
      <span>{config.label}</span>
    </span>
  );
}
