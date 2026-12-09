import { Link } from 'react-router-dom';
import BrandLogo from '../ui/BrandLogo';

export default function PublicFooter() {
  return (
    <footer className="bg-deep-navy text-brand-dark-text border-t border-brand-dark-border py-xl px-[var(--space-page-x)]">
      <div className="landing-container flex flex-col md:flex-row items-start md:items-center justify-between gap-lg">
        <BrandLogo to="/" onDark size="sm" />

        <div className="flex flex-wrap items-center gap-lg">
          <Link
            to="/contact"
            className="font-label text-label-lg text-brand-dark-muted hover:text-white transition-colors"
          >
            Contact
          </Link>
          <Link
            to="/privacy"
            className="font-label text-label-lg text-brand-dark-muted hover:text-white transition-colors"
          >
            Privacy
          </Link>
          <span className="font-body text-body-md text-brand-dark-muted">
            © 2026 InvoiceFlow. All rights reserved.
          </span>
        </div>
      </div>
    </footer>
  );
}
