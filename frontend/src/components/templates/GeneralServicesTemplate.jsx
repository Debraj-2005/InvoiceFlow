import StatusBadge from '../ui/StatusBadge';
import InvoiceSignatureBlock from './InvoiceSignatureBlock';
import { formatCurrency, formatDisplayDate } from '../../utils/format';

/**
 * General Services template (Pro+): structured service-summary header cards,
 * clean tabular breakdown, highlighted total card, and signature sign-off.
 */
export default function GeneralServicesTemplate({ invoice, sender }) {
  const currency = invoice.currency || 'USD';
  const items = invoice.items || [];

  return (
    <div className="flex flex-col gap-lg">
      {/* Service Header Band */}
      <div className="rounded bg-cool-white border border-light-slate p-md flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col gap-xs min-w-0">
          <span className="font-label text-label-sm text-electric-blue uppercase">
            Service Invoice
          </span>
          <span className="font-headline text-headline-md text-midnight-navy truncate">
            {sender?.name || 'Service Provider'}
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
          <span className="font-body text-body-md text-on-draft-container">
            Service date: {formatDisplayDate(invoice.issueDate)}
          </span>
          {invoice.dueDate && (
            <span className="font-label text-label-sm text-on-draft-container">
              Payment due: {formatDisplayDate(invoice.dueDate)}
            </span>
          )}
        </div>
      </div>

      {/* Recipient Block */}
      <div className="flex flex-col gap-xs px-xs">
        <span className="font-label text-label-sm text-on-draft-container uppercase">
          Service Recipient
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

      {/* Service Details Table */}
      <div className="rounded border border-light-slate overflow-hidden">
        <div className="grid grid-cols-12 bg-midnight-navy text-white px-md py-sm gap-xs">
          <span className="col-span-6 font-label text-label-sm uppercase">
            Service Provided
          </span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Qty
          </span>
          <span className="col-span-4 font-label text-label-sm uppercase text-right">
            Charge
          </span>
        </div>

        <div className="divide-y divide-light-slate bg-white">
          {items.length === 0 ? (
            <div className="px-md py-md text-center font-body text-body-md text-on-draft-container">
              No services listed yet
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
                    {item.description || 'General service'}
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

      {/* Totals & Notes */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md items-start pt-xs">
        <div className="flex flex-col gap-xs">
          {invoice.notes && (
            <>
              <span className="font-label text-label-sm text-on-draft-container uppercase">
                Service Notes
              </span>
              <p className="font-body text-body-md text-slate whitespace-pre-line">
                {invoice.notes}
              </p>
            </>
          )}
        </div>

        <div className="rounded bg-cool-white border border-light-slate p-md flex flex-col gap-xs">
          <div className="flex items-center justify-between font-body text-body-md text-on-draft-container">
            <span>Subtotal</span>
            <span className="font-mono text-mono-md text-dark-navy tabular-nums">
              {formatCurrency(invoice.subtotal, currency)}
            </span>
          </div>
          <div className="flex items-center justify-between font-body text-body-md text-on-draft-container">
            <span>Tax ({Number(invoice.taxPercent) || 0}%)</span>
            <span className="font-mono text-mono-md text-dark-navy tabular-nums">
              {formatCurrency(invoice.taxAmount, currency)}
            </span>
          </div>
          {Number(invoice.discount) > 0 && (
            <div className="flex items-center justify-between font-body text-body-md text-on-draft-container">
              <span>Discount</span>
              <span className="font-mono text-mono-md text-dark-navy tabular-nums">
                -{formatCurrency(invoice.discount, currency)}
              </span>
            </div>
          )}
          <div className="flex items-center justify-between pt-sm border-t border-light-slate">
            <span className="font-title text-title-md text-midnight-navy">
              Total Due
            </span>
            <span className="font-headline text-headline-md text-electric-blue tabular-nums">
              {formatCurrency(invoice.total, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Signature Footer */}
      <div className="pt-md border-t border-light-slate flex justify-end">
        <InvoiceSignatureBlock
          signature={invoice.signature}
          fallbackName={sender?.name}
        />
      </div>
    </div>
  );
}
