import { Trash2, X } from 'lucide-react';

/**
 * Confirmation dialog for permanent invoice deletion (DESIGN.md Section 9A).
 */
export default function DeleteInvoiceModal({
  isOpen,
  invoiceNo,
  deleting,
  error,
  onCancel,
  onConfirm,
}) {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-deep-navy/60 flex items-center justify-center p-md overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-invoice-title"
    >
      <div className="modal-enter bg-white rounded-md border border-light-slate shadow-xl max-w-[min(100%,448px)] w-full p-lg flex flex-col gap-md my-auto">
        <div className="flex items-start justify-between gap-md">
          <div className="flex items-center gap-sm">
            <span className="w-10 h-10 rounded-full bg-light-error-container text-light-error flex items-center justify-center shrink-0">
              <Trash2 className="w-5 h-5" aria-hidden="true" />
            </span>
            <h2
              id="delete-invoice-title"
              className="font-headline text-headline-md text-midnight-navy"
            >
              Delete invoice {invoiceNo}?
            </h2>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            aria-label="Close delete confirmation"
            className="inline-flex items-center justify-center w-9 h-9 rounded bg-white text-slate border border-light-slate hover:text-midnight-navy hover:border-light-outline-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue shrink-0 transition-colors"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        <p className="font-body text-body-md text-on-draft-container">
          This permanently deletes the invoice and cannot be undone. Deleting an invoice
          does not restore your Free plan lifetime invoice quota.
        </p>

        {error && (
          <p
            role="alert"
            className="rounded bg-light-error-container/50 border border-light-error/40 p-sm font-label text-label-sm text-light-on-error-container"
          >
            {error}
          </p>
        )}

        <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-sm pt-xs">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue font-label text-label-lg transition-colors"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="inline-flex items-center justify-center px-md py-sm rounded bg-light-error text-white hover:opacity-90 disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-light-error font-label text-label-lg shadow-sm transition-opacity"
          >
            {deleting ? 'Deleting...' : 'Delete invoice'}
          </button>
        </div>
      </div>
    </div>
  );
}
