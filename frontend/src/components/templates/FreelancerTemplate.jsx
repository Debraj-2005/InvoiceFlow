import StatusBadge from '../ui/StatusBadge';
import InvoiceSignatureBlock from './InvoiceSignatureBlock';
import { formatCurrency, formatDisplayDate } from '../../utils/format';

/**
 * Freelancer template: clean studio layout matching the Stitch Workspace live preview.
 */
export default function FreelancerTemplate({ invoice, sender }) {
  const currency = invoice.currency || 'USD';
  const items = invoice.items || [];

  return (
    <div className="flex flex-col gap-lg">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-md pb-md border-b border-light-slate">
        <div className="flex flex-col gap-xs min-w-0">
          <span className="font-headline text-title-lg text-midnight-navy truncate">
            {sender?.name || 'Your Business'}
          </span>
          <span className="font-body text-body-md text-slate truncate">
            {sender?.email || ''}
          </span>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-xs">
          <div className="flex items-center gap-sm">
            <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
              {invoice.invoiceNo || 'NEW'}
            </span>
            <StatusBadge status={invoice.status} />
          </div>
          <span className="font-body text-body-md text-slate">
            Issued {formatDisplayDate(invoice.issueDate)}
            {invoice.dueDate ? ` · Due ${formatDisplayDate(invoice.dueDate)}` : ''}
          </span>
        </div>
      </div>

      {/* Bill To */}
      <div className="flex flex-col gap-xs">
        <span className="font-label text-label-sm text-on-draft-container uppercase">
          Bill to
        </span>
        <p className="font-title text-title-md text-midnight-navy">
          {invoice.client?.name || 'Client name'}
        </p>
        {invoice.client?.email && (
          <p className="font-body text-body-md text-slate">{invoice.client.email}</p>
        )}
        {invoice.client?.address && (
          <p className="font-body text-body-md text-slate">{invoice.client.address}</p>
        )}
      </div>

      {/* Line Items */}
      <div className="rounded bg-cool-white border border-light-slate overflow-hidden">
        <div className="grid grid-cols-12 px-md py-sm border-b border-light-slate text-on-draft-container gap-xs">
          <span className="col-span-6 font-label text-label-sm uppercase">
            Description
          </span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Qty
          </span>
          <span className="col-span-4 font-label text-label-sm uppercase text-right">
            Amount
          </span>
        </div>

        <div className="divide-y divide-light-slate bg-white">
          {items.length === 0 ? (
            <div className="px-md py-md text-center font-body text-body-md text-on-draft-container">
              No line items added yet
            </div>
          ) : (
            items.map((item, idx) => {
              const qty = Number(item.quantity) || 0;
              const unitPrice = Number(item.unitPrice) || 0;
              return (
                <div
                  key={idx}
                  className="grid grid-cols-12 px-md py-sm items-center gap-xs"
                >
                  <span className="col-span-6 font-body text-body-md text-dark-navy break-words">
                    {item.description || 'Untitled item'}
                  </span>
                  <span className="col-span-2 font-mono text-mono-md text-slate text-right tabular-nums">
                    {qty}
                  </span>
                  <span className="col-span-4 font-mono text-mono-md text-midnight-navy text-right tabular-nums">
                    {formatCurrency(qty * unitPrice, currency)}
                  </span>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Totals */}
      <div className="flex flex-col items-end gap-xs">
        <div className="w-full sm:w-64 flex items-center justify-between font-body text-body-md text-slate">
          <span>Subtotal</span>
          <span className="font-mono text-mono-md text-dark-navy tabular-nums">
            {formatCurrency(invoice.subtotal, currency)}
          </span>
        </div>
        <div className="w-full sm:w-64 flex items-center justify-between font-body text-body-md text-slate">
          <span>Tax ({Number(invoice.taxPercent) || 0}%)</span>
          <span className="font-mono text-mono-md text-dark-navy tabular-nums">
            {formatCurrency(invoice.taxAmount, currency)}
          </span>
        </div>
        {Number(invoice.discount) > 0 && (
          <div className="w-full sm:w-64 flex items-center justify-between font-body text-body-md text-slate">
            <span>Discount</span>
            <span className="font-mono text-mono-md text-dark-navy tabular-nums">
              -{formatCurrency(invoice.discount, currency)}
            </span>
          </div>
        )}
        <div className="w-full sm:w-64 flex items-center justify-between pt-sm border-t border-light-slate">
          <span className="font-title text-title-md text-midnight-navy">Total</span>
          <span className="font-headline text-headline-md text-midnight-navy tabular-nums">
            {formatCurrency(invoice.total, currency)}
          </span>
        </div>
      </div>

      {/* Notes & Signature */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-md border-t border-light-slate items-end">
        <div className="flex flex-col gap-xs">
          {invoice.notes && (
            <>
              <span className="font-label text-label-sm text-on-draft-container uppercase">
                Notes
              </span>
              <p className="font-body text-body-md text-slate whitespace-pre-line">
                {invoice.notes}
              </p>
            </>
          )}
        </div>

        <InvoiceSignatureBlock
          signature={invoice.signature}
          fallbackName={sender?.name}
        />
      </div>
    </div>
  );
}
