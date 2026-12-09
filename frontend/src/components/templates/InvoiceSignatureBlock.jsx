/**
 * Renders the invoice's typed, drawn, or uploaded signature snapshot consistently
 * across all built-in invoice templates.
 */
export default function InvoiceSignatureBlock({ signature, fallbackName }) {
  const sigType = signature?.type || 'typed';
  const sigData = signature?.data || '';

  return (
    <div className="flex flex-col items-start sm:items-end gap-xs">
      {sigType === 'typed' ? (
        <span
          className="text-midnight-navy leading-none py-xs"
          style={{
            fontFamily: '"Caveat", cursive',
            fontSize: '28px',
          }}
        >
          {sigData || fallbackName || 'Authorized'}
        </span>
      ) : sigData ? (
        <img
          src={sigData}
          alt="Authorized signature"
          className="h-12 w-auto max-w-[180px] object-contain"
        />
      ) : (
        <div className="h-10 w-36 border-b border-light-slate" />
      )}
      <span className="font-label text-label-sm text-on-draft-container">
        Authorized signature
      </span>
    </div>
  );
}
