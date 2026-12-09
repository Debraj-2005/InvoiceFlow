import StatusBadge from '../ui/StatusBadge';
import InvoiceSignatureBlock from './InvoiceSignatureBlock';
import { formatCurrency, formatDisplayDate } from '../../utils/format';

/**
 * Consulting template (Pro+): Editorial serif header, ruled executive fee table,
 * formal prepared-for block, and signature footer.
 */
export default function ConsultingTemplate({ invoice, sender }) {
  const currency = invoice.currency || 'USD';
  const items = invoice.items || [];

  return (
    <div className="flex flex-col gap-lg">
      {/* Executive Header */}
      <div className="flex flex-wrap items-start justify-between gap-md pb-md border-b-2 border-midnight-navy">
        <div className="flex flex-col gap-xs min-w-0">
          <span className="font-label text-label-sm text-on-draft-container uppercase tracking-wider">
            Advisory &amp; Consulting Fee Note
          </span>
          <span
            className="text-midnight-navy font-bold leading-tight truncate"
            style={{ fontFamily: '"Merriweather", Georgia, serif', fontSize: '22px' }}
          >
            {sender?.name || 'Your Consulting Practice'}
          </span>
          {sender?.email && (
            <span className="font-body text-body-md text-slate truncate">
              {sender.email}
            </span>
          )}
        </div>

        <div className="flex flex-col items-start sm:items-end gap-xs">
          <StatusBadge status={invoice.status} />
          <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
            Ref: {invoice.invoiceNo || 'NEW'}
          </span>
          <span className="font-body text-body-md text-slate">
            Issued {formatDisplayDate(invoice.issueDate)}
            {invoice.dueDate ? ` · Due ${formatDisplayDate(invoice.dueDate)}` : ''}
          </span>
        </div>
      </div>

      {/* Prepared For */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-on-draft-container uppercase">
            Prepared For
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

        <div className="flex flex-col sm:items-end gap-xs">
          <span className="font-label text-label-sm text-on-draft-container uppercase">
            Billing Currency
          </span>
          <span className="font-mono text-mono-md text-midnight-navy">{currency}</span>
        </div>
      </div>

      {/* Ruled Engagement Table */}
      <div className="border-y border-midnight-navy/30">
        <div className="grid grid-cols-12 py-sm border-b border-light-slate text-on-draft-container gap-xs">
          <span className="col-span-5 font-label text-label-sm uppercase">
            Engagement / Scope
          </span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Hours
          </span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Rate
          </span>
          <span className="col-span-3 font-label text-label-sm uppercase text-right">
            Fee
          </span>
        </div>

        <div className="divide-y divide-light-slate">
          {items.length === 0 ? (
            <div className="py-md text-center font-body text-body-md text-on-draft-container">
              No consulting items added yet
            </div>
          ) : (
            items.map((item, idx) => {
              const qty = Number(item.quantity) || 0;
              const unitPrice = Number(item.unitPrice) || 0;
              return (
                <div key={idx} className="grid grid-cols-12 py-sm items-center gap-xs">
                  <span className="col-span-5 font-body text-body-md text-dark-navy break-words">
                    {item.description || 'Advisory service'}
                  </span>
                  <span className="col-span-2 font-mono text-mono-md text-slate text-right tabular-nums">
                    {qty}
                  </span>
                  <span className="col-span-2 font-mono text-mono-md text-slate text-right tabular-nums">
                    {formatCurrency(unitPrice, currency)}
                  </span>
                  <span className="col-span-3 font-mono text-mono-md text-midnight-navy text-right tabular-nums">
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
          <span>Professional Fees</span>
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
            <span>Adjustment / Discount</span>
            <span className="font-mono text-mono-md text-dark-navy tabular-nums">
              -{formatCurrency(invoice.discount, currency)}
            </span>
          </div>
        )}
        <div className="w-full sm:w-64 flex items-center justify-between pt-sm border-t-2 border-midnight-navy">
          <span className="font-title text-title-md text-midnight-navy">Balance Due</span>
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
                Advisory Notes &amp; Terms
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
