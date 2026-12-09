import StatusBadge from '../ui/StatusBadge';
import InvoiceSignatureBlock from './InvoiceSignatureBlock';
import { formatCurrency, formatDisplayDate } from '../../utils/format';

/**
 * Retail template: bold Midnight Navy top banner, structured 2-column party cards,
 * unit-price line-item table, highlighted Total Due box, and signature sign-off.
 */
export default function RetailTemplate({ invoice, sender }) {
  const currency = invoice.currency || 'USD';
  const items = invoice.items || [];

  return (
    <div className="flex flex-col gap-lg">
      {/* Bold Navy Banner */}
      <div className="rounded bg-midnight-navy text-white p-md flex flex-wrap items-center justify-between gap-md">
        <div className="flex flex-col gap-xs">
          <span className="font-label text-label-sm text-brand-dark-muted uppercase">
            Tax / Retail Invoice
          </span>
          <span className="font-headline text-headline-md text-white font-mono tabular-nums">
            {invoice.invoiceNo || 'NEW'}
          </span>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-xs">
          <StatusBadge status={invoice.status} />
          <span className="font-body text-body-md text-brand-dark-muted">
            {formatDisplayDate(invoice.issueDate)}
            {invoice.dueDate ? ` → ${formatDisplayDate(invoice.dueDate)}` : ''}
          </span>
        </div>
      </div>

      {/* Two-Column Sender & Customer Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-sm">
        <div className="rounded bg-cool-white border border-light-slate p-md flex flex-col gap-xs">
          <span className="font-label text-label-sm text-on-draft-container uppercase">
            Seller
          </span>
          <p className="font-title text-title-md text-midnight-navy">
            {sender?.name || 'Your Store'}
          </p>
          <p className="font-body text-body-md text-slate">{sender?.email || ''}</p>
        </div>

        <div className="rounded bg-cool-white border border-light-slate p-md flex flex-col gap-xs">
          <span className="font-label text-label-sm text-on-draft-container uppercase">
            Customer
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
      </div>

      {/* Itemized Table with Unit Price */}
      <div className="rounded border border-light-slate overflow-hidden">
        <div className="grid grid-cols-12 bg-draft-container px-md py-sm text-on-draft-container gap-xs">
          <span className="col-span-5 font-label text-label-sm uppercase">Item</span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Qty
          </span>
          <span className="col-span-2 font-label text-label-sm uppercase text-right">
            Price
          </span>
          <span className="col-span-3 font-label text-label-sm uppercase text-right">
            Total
          </span>
        </div>

        <div className="divide-y divide-light-slate bg-white">
          {items.length === 0 ? (
            <div className="px-md py-md text-center font-body text-body-md text-on-draft-container">
              No items added yet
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
                  <span className="col-span-5 font-body text-body-md text-dark-navy break-words">
                    {item.description || 'Untitled item'}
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

      {/* Summary + Highlighted Total Box */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-md items-end pt-xs">
        <div className="flex flex-col gap-md">
          {invoice.notes && (
            <div className="flex flex-col gap-xs">
              <span className="font-label text-label-sm text-on-draft-container uppercase">
                Terms &amp; notes
              </span>
              <p className="font-body text-body-md text-slate whitespace-pre-line">
                {invoice.notes}
              </p>
            </div>
          )}
          <div className="sm:hidden">
            <InvoiceSignatureBlock
              signature={invoice.signature}
              fallbackName={sender?.name}
            />
          </div>
        </div>

        <div className="flex flex-col gap-md">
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
              <span className="font-title text-title-md text-midnight-navy">Total Due</span>
              <span className="font-headline text-headline-md text-electric-blue tabular-nums">
                {formatCurrency(invoice.total, currency)}
              </span>
            </div>
          </div>

          <div className="hidden sm:flex justify-end">
            <InvoiceSignatureBlock
              signature={invoice.signature}
              fallbackName={sender?.name}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
