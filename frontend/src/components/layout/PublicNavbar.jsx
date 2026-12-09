import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import BrandLogo from '../ui/BrandLogo';
import { useAuth } from '../../context/AuthContext';

const NAV_LINKS = [
  { href: '/#features', label: 'Features' },
  { href: '/#how-it-works', label: 'How it works' },
  { href: '/#pricing', label: 'Pricing' },
  { href: '/#about', label: 'About' },
];

export default function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-light-slate">
      <div className="landing-container px-[var(--space-page-x)] h-16 flex items-center justify-between gap-md">
        <BrandLogo to="/" />

        <nav
          className="hidden lg:flex items-center gap-xl"
          aria-label="Primary navigation"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="font-label text-label-lg text-slate hover:text-midnight-navy transition-colors"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="hidden lg:flex items-center gap-sm">
          {isAuthenticated ? (
            <>
              <Link
                to="/app"
                className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors font-label text-label-lg"
              >
                Open app
              </Link>
              <Link
                to="/app"
                className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
              >
                Start free
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors font-label text-label-lg"
              >
                Login
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
              >
                Start free
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          aria-expanded={mobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label="Toggle navigation menu"
          className="lg:hidden inline-flex items-center justify-center w-10 h-10 rounded bg-white text-midnight-navy border border-light-slate hover:bg-cool-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
        >
          {mobileMenuOpen ? (
            <X className="w-[22px] h-[22px]" aria-hidden="true" />
          ) : (
            <Menu className="w-[22px] h-[22px]" aria-hidden="true" />
          )}
        </button>
      </div>

      {/* Mobile / Tablet Navigation Drawer */}
      {mobileMenuOpen && (
        <div
          id="mobile-menu"
          className="lg:hidden border-t border-light-slate bg-white px-[var(--space-page-x)] py-md"
        >
          <nav className="flex flex-col gap-md" aria-label="Mobile navigation">
            {NAV_LINKS.map((item) => (
              <a
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className="font-label text-label-lg text-dark-navy hover:text-electric-blue py-xs"
              >
                {item.label}
              </a>
            ))}

            <div className="grid grid-cols-2 gap-sm pt-sm border-t border-light-slate">
              {isAuthenticated ? (
                <>
                  <Link
                    to="/app"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue font-label text-label-lg"
                  >
                    Open app
                  </Link>
                  <Link
                    to="/app"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white font-label text-label-lg"
                  >
                    Start free
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue font-label text-label-lg"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMobileMenuOpen(false)}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white font-label text-label-lg"
                  >
                    Start free
                  </Link>
                </>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
