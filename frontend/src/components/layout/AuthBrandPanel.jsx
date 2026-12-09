import BrandLogo from '../ui/BrandLogo';

/**
 * Midnight Navy brand panel shared by Login and Signup.
 * Collapses to a compact header on mobile/tablet and expands to 50% width on desktop.
 */
export default function AuthBrandPanel({
  tagline,
  footerNote,
  badgeVariant = 'paid',
}) {
  const isPaid = badgeVariant === 'paid';

  return (
    <aside className="auth-brand-panel bg-midnight-navy text-brand-dark-text flex flex-col justify-between gap-lg border-b lg:border-b-0 lg:border-r border-brand-dark-border">
      <div className="flex flex-col gap-sm">
        <BrandLogo to="/" onDark />
        <p className="font-body text-body-md lg:text-body-lg text-brand-dark-muted max-w-[min(100%,448px)]">
          {tagline}
        </p>
      </div>

      {/* Desktop-only invoice illustration matching Stitch auth screens */}
      <div className="hidden lg:flex flex-col items-center justify-center flex-1 py-xl">
        <svg
          width="360"
          height="280"
          viewBox="0 0 360 280"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
          className="w-full max-w-[min(100%,384px)]"
        >
          <rect
            x="44"
            y="18"
            width="272"
            height="224"
            rx="12"
            fill="#071426"
            stroke="#1E314D"
            strokeWidth="1.5"
          />
          <rect x="28" y="34" width="272" height="224" rx="12" fill="#FFFFFF" />
          <rect x="52" y="58" width="84" height="12" rx="4" fill="#041934" />
          <rect x="52" y="78" width="56" height="8" rx="4" fill="#E2E8F0" />

          {isPaid ? (
            <>
              <rect x="218" y="56" width="58" height="22" rx="11" fill="#C5FFC8" />
              <circle cx="231" cy="67" r="4" fill="#12883E" />
              <rect x="240" y="64" width="24" height="6" rx="3" fill="#005320" />
            </>
          ) : (
            <>
              <rect x="210" y="56" width="66" height="22" rx="11" fill="#D7E2FF" />
              <circle cx="223" cy="67" r="4" fill="#0067D6" />
              <rect x="232" y="64" width="32" height="6" rx="3" fill="#004492" />
            </>
          )}

          <line x1="52" y1="104" x2="276" y2="104" stroke="#E2E8F0" strokeWidth="1" />
          <rect
            x="52"
            y="122"
            width="128"
            height="9"
            rx="4"
            fill="#10243E"
            fillOpacity="0.75"
          />
          <rect x="224" y="122" width="52" height="9" rx="4" fill="#041934" />
          <rect
            x="52"
            y="146"
            width="104"
            height="9"
            rx="4"
            fill="#64748B"
            fillOpacity="0.45"
          />
          <rect x="232" y="146" width="44" height="9" rx="4" fill="#041934" />
          <rect
            x="52"
            y="170"
            width="140"
            height="9"
            rx="4"
            fill="#64748B"
            fillOpacity="0.45"
          />
          <rect x="228" y="170" width="48" height="9" rx="4" fill="#041934" />
          <line x1="52" y1="196" x2="276" y2="196" stroke="#E2E8F0" strokeWidth="1" />

          <path
            d="M56 232C64 218 72 215 76 227C79 235 86 220 92 222C97 224 102 229 112 223"
            stroke="#0067D6"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect
            x="206"
            y="214"
            width="70"
            height="20"
            rx="6"
            fill="#F5F8FC"
            stroke="#E2E8F0"
            strokeWidth="1"
          />
          <rect x="218" y="221" width="46" height="6" rx="3" fill="#0067D6" />
        </svg>
      </div>

      <p className="hidden lg:block font-label text-label-md text-brand-dark-muted">
        {footerNote}
      </p>
    </aside>
  );
}
