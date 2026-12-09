import { Link } from 'react-router-dom';

/**
 * Renders the provided InvoiceFlow logo image as-is without redrawing it.
 * On dark surfaces (Midnight Navy / Deep Navy), wraps it in a crisp white badge
 * so the dark/blue logo mark remains high contrast.
 */
export default function BrandLogo({ to = '/', onDark = false, size = 'md' }) {
  const heightClass = size === 'sm' ? 'h-6' : 'h-7 sm:h-8';

  const image = (
    <img
      src="/logo.png"
      alt="InvoiceFlow"
      className={`${heightClass} w-auto object-contain block`}
    />
  );

  const content = onDark ? (
    <span className="inline-flex items-center rounded bg-white px-2.5 py-1 shadow-sm">
      {image}
    </span>
  ) : (
    image
  );

  if (!to) {
    return <span className="inline-flex items-center w-fit">{content}</span>;
  }

  return (
    <Link
      to={to}
      className="inline-flex items-center w-fit rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
    >
      {content}
    </Link>
  );
}
