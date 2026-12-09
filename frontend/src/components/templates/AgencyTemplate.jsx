import StatusBadge from '../ui/StatusBadge';
import InvoiceSignatureBlock from './InvoiceSignatureBlock';
import { formatCurrency, formatDisplayDate } from '../../utils/format';

/**
 * Agency template (Pro+): Electric Blue accent rail, two-column studio header,
 * striped deliverables table, and clean summary card.
 */
export default function AgencyTemplate({ invoice, sender }) {
  const currency = invoice.currency || 'USD';
  const items = invoice.items || [];

  return (
    <div className="flex flex-col gap-lg">
      {/* Studio Header with Electric Blue Accent Rail */}
      <div className="border-l-4 border-electric-blue pl-md flex flex-wrap items-start justify-between gap-md">
        <div className="flex flex-col gap-xs min-w-0">
          <span className="font-label text-label-sm text-electric-blue uppercase tracking-wider">
            Creative &amp; Agency Statement
          </span>
          <span className="font-headline text-headline-md text-midnight-navy truncate">
            {sender?.name || 'Your Agency'}
          </span>
          {sender?.email && (
            <span className="font-body text-body-md text-slate truncate">
              {sender.email}
            </span>
          )}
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
          </span>
          {invoice.dueDate && (
            <span className="font-label text-label-sm text-on-draft-container">
              Due {formatDisplayDate(invoice.dueDate)}
            </span>
          )}
        </div>
      </div>

      {/* Client & Billing Metadata Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-md rounded bg-cool-white border border-light-slate p-md">
        <div className="sm:col-span-2 flex flex-col gap-xs">
          <span className="font-label text-label-sm text-on-draft-container uppercase">
            Client / Partner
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

        <div className="flex flex-col sm:items-end justify-center gap-xs border-t sm:border-t-0 sm:border-l border-light-slate pt-sm sm:pt-0 sm:pl-md">
          <span className="font-label text-label-sm text-on-draft-container uppercase">
            Total Amount
          </span>
          <span className="font-headline text-headline-md text-electric-blue tabular-nums">
            {formatCurrency(invoice.total, currency)}
          </span>
        </div>
      </div>

      {/* Deliverables Table */}
      <div className="flex flex-col">
        <div className="grid grid-cols-12 pb-sm border-b-2 border-midnight-navy text-midnight-navy gap-xs">
          <span className="col-span-6 font-label text-label-sm uppercase">
            Deliverable
          </span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Units
          </span>
          <span className="col-span-4 font-label text-label-sm uppercase text-right">
            Line Total
          </span>
        </div>

        <div className="divide-y divide-light-slate">
          {items.length === 0 ? (
            <div className="py-md text-center font-body text-body-md text-on-draft-container">
              No deliverables added yet
            </div>
          ) : (
            items.map((item, idx) => {
              const qty = Number(item.quantity) || 0;
              const unitPrice = Number(item.unitPrice) || 0;
              return (
                <div
                  key={idx}
                  className={`grid grid-cols-12 px-xs py-sm items-center gap-xs ${
                    idx % 2 === 1 ? 'bg-cool-white/60' : ''
                  }`}
                >
                  <div className="col-span-6 flex flex-col">
                    <span className="font-body text-body-md text-dark-navy break-words">
                      {item.description || 'Untitled deliverable'}
                    </span>
                    <span className="font-label text-label-sm text-slate">
                      {formatCurrency(unitPrice, currency)} / unit
                    </span>
                  </div>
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
      <div className="flex justify-end">
        <div className="w-full sm:w-72 rounded bg-cool-white border border-light-slate p-md flex flex-col gap-xs">
          <div className="flex items-center justify-between font-body text-body-md text-slate">
            <span>Subtotal</span>
            <span className="font-mono text-mono-md text-dark-navy tabular-nums">
              {formatCurrency(invoice.subtotal, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between font-body text-body-md text-slate">
            <span>Tax ({Number(invoice.taxPercent) || 0}%)</span>
            <span className="font-mono text-mono-md text-dark-navy tabular-nums">
              {formatCurrency(invoice.taxAmount, currency)}
            </span>
          </div>
          {Number(invoice.discount) > 0 && (
            <div className="flex items-center justify-between font-body text-body-md text-slate">
              <span>Discount</span>
              <span className="font-mono text-mono-md text-dark-navy tabular-nums">
                -{formatCurrency(invoice.discount, currency)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between pt-sm border-t border-light-slate">
            <span className="font-title text-title-md text-midnight-navy">Amount Due</span>
            <span className="font-headline text-headline-md text-midnight-navy tabular-nums">
              {formatCurrency(invoice.total, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Notes & Signature */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md pt-md border-t border-light-slate items-end">
        <div className="flex flex-col gap-xs">
          {invoice.notes && (
            <>
              <span className="font-label text-label-sm text-on-draft-container uppercase">
                Project notes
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
