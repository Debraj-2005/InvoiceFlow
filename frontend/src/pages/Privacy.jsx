import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';

const PRIVACY_SECTIONS = [
  {
    title: '1. Information we collect',
    body: 'When you sign up for InvoiceFlow, we store your name, email address, country, default currency, and a bcrypt-hashed version of your password. When you create invoices, we store the client details, line items, currency, notes, and signature snapshot you enter so you can access your invoice history across sessions.',
  },
  {
    title: '2. How your information is used',
    body: 'Your account and invoice data are used strictly to authenticate your session, calculate invoice totals on the server, enforce your active plan entitlements, and display your billing and invoice history. We do not sell your personal or client data to third parties.',
  },
  {
    title: '3. Private accounts & security',
    body: 'Every invoice and payment record is scoped to your account ID and requires a valid authentication token to read, edit, or delete. PDF downloads are generated locally inside your browser using print-to-PDF rather than uploading documents to third-party servers.',
  },
  {
    title: '4. Payments & demo mode',
    body: 'While demo mode is active, plan upgrades record a demo transaction entry for testing without charging a real card or collecting card numbers.',
  },
  {
    title: '5. Questions & data requests',
    body: 'If you have questions about your stored information or would like your demo data removed, please reach out through our Contact page.',
  },
];

export default function Privacy() {
  return (
    <div className="min-h-dvh flex flex-col bg-cool-white text-dark-navy font-body">
      <PublicNavbar />

      <main className="flex-1 landing-section-pad">
        <div className="max-w-[min(100%,896px)] mx-auto flex flex-col gap-lg">
          <div className="flex flex-col gap-sm">
            <Link
              to="/"
              className="inline-flex items-center gap-xs font-label text-label-md text-slate hover:text-midnight-navy transition-colors w-fit"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              <span>Back to home</span>
            </Link>
          </div>

          <article className="bg-white rounded-md border border-light-slate p-lg md:p-xl shadow-sm flex flex-col gap-lg">
            <div className="flex flex-wrap items-start justify-between gap-md pb-md border-b border-light-slate">
              <div className="flex items-center gap-sm">
                <span className="w-10 h-10 rounded-full bg-light-primary-container text-light-on-primary-container flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" aria-hidden="true" />
                </span>
                <div className="flex flex-col gap-xs">
                  <h1 className="font-headline text-headline-lg text-midnight-navy">
                    Privacy Policy
                  </h1>
                  <p className="font-label text-label-md text-on-draft-container">
                    Effective date: December 8, 2026
                  </p>
                </div>
              </div>
            </div>

            <p className="font-body text-body-lg text-slate">
              InvoiceFlow respects your privacy and keeps your business and client
              records private to your account.
            </p>

            <div className="flex flex-col gap-lg">
              {PRIVACY_SECTIONS.map((section) => (
                <section key={section.title} className="flex flex-col gap-xs">
                  <h2 className="font-title text-title-lg text-midnight-navy">
                    {section.title}
                  </h2>
                  <p className="font-body text-body-md text-dark-navy leading-relaxed">
                    {section.body}
                  </p>
                </section>
              ))}
            </div>

            <div className="pt-md border-t border-light-slate flex flex-wrap items-center justify-between gap-sm">
              <span className="font-body text-body-md text-on-draft-container">
                Need help or have a privacy question?
              </span>
              <Link
                to="/contact"
                className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-md transition-colors"
              >
                Go to Contact
              </Link>
            </div>
          </article>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
