import { Link } from 'react-router-dom';
import {
  ArrowLeftRight,
  Check,
  CheckCircle2,
  FileCheck,
  FilePenLine,
  FileText,
  Layers,
  ListChecks,
  PenLine,
  PenTool,
  Sparkles,
} from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';
import { useAuth } from '../context/AuthContext';

const FEATURES = [
  {
    icon: Layers,
    title: 'Industry templates',
    description:
      'Start with clean layouts tailored for freelancers, retail shops, agencies, and consultants—ready for your business details.',
    isAi: false,
  },
  {
    icon: PenTool,
    title: 'Built-in signatures',
    description:
      'Draw, type, or upload your authorized signature directly onto any invoice so approvals and client sign-offs stay official.',
    isAi: false,
  },
  {
    icon: ArrowLeftRight,
    title: 'Multiple currencies',
    description:
      'Bill local and international clients in INR, USD, PKR, BDT, EUR, GBP, or AED with automatic symbol formatting and tabular totals.',
    isAi: false,
  },
  {
    icon: FileText,
    title: 'Instant PDF download',
    description:
      'Export crisp, print-ready PDF invoices in a single click with sharp typography, itemized tax rows, and zero layout shifts.',
    isAi: false,
  },
  {
    icon: ListChecks,
    title: 'Track paid & unpaid',
    description:
      'Know where every invoice stands at a glance with clear Draft, Published, and Paid status badges across your invoice list.',
    isAi: false,
  },
  {
    icon: Sparkles,
    title: 'AI-written notes',
    description:
      'Turn brief project summaries into polite payment terms, thank-you notes, and clear client messages in seconds.',
    isAi: true,
  },
];

const STEPS = [
  {
    step: 'Step 1',
    icon: FilePenLine,
    title: 'Create',
    description:
      'Choose an industry template, enter your client details, and add billable line items with quantities, rates, and tax.',
  },
  {
    step: 'Step 2',
    icon: PenLine,
    title: 'Customize and sign',
    description:
      'Select your billing currency, add payment notes, and apply your signature so every invoice reflects your brand.',
  },
  {
    step: 'Step 3',
    icon: FileCheck,
    title: 'Download and track',
    description:
      'Download a clean PDF to send to your client and keep tabs on Draft, Published, and Paid statuses from your workspace.',
  },
];

const HERO_LINE_ITEMS = [
  { desc: 'Brand Identity & Guidelines', qty: '1', amt: '$2,400.00' },
  { desc: 'Design System Components', qty: '1', amt: '$1,650.00' },
  { desc: 'Responsive Prototype QA', qty: '8 hrs', amt: '$800.00' },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-dvh flex flex-col bg-cool-white text-dark-navy font-body">
      <PublicNavbar />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="landing-section-pad">
          <div className="landing-container grid grid-cols-1 lg:grid-cols-12 gap-xl items-center">
            <div className="lg:col-span-6 flex flex-col items-start gap-lg">
              <h1 className="font-display text-display-lg text-midnight-navy text-balance">
                Create professional invoices in minutes
              </h1>
              <p className="font-body text-body-lg text-on-draft-container max-w-[min(100%,62ch)]">
                Built for freelancers and small businesses who want clean, client-ready
                invoices without bloated accounting software. Draft, sign, export to PDF,
                and track every payment in one calm workspace.
              </p>
              <div className="flex flex-wrap items-center gap-md pt-xs">
                <Link
                  to={isAuthenticated ? '/app' : '/signup'}
                  className="inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
                >
                  {isAuthenticated ? 'Open app' : 'Start free'}
                </Link>
                <a
                  href="#pricing"
                  className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors font-label text-label-lg"
                >
                  See pricing
                </a>
              </div>
              <p className="font-label text-label-md text-on-draft-container">
                No credit card required · Start with 2 free invoices
              </p>
            </div>

            {/* Hero Invoice Preview Mockup */}
            <div className="lg:col-span-6">
              <article className="bg-white rounded-md border border-light-slate p-lg md:p-xl shadow-lg flex flex-col gap-lg">
                <div className="flex flex-wrap items-start justify-between gap-md pb-md border-b border-light-slate">
                  <div className="flex flex-col gap-xs">
                    <div className="flex items-center gap-sm">
                      <span className="font-mono text-mono-md text-midnight-navy tabular-nums">
                        INV-2026-1042
                      </span>
                      <span
                        role="status"
                        className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span className="font-label text-label-sm">Paid</span>
                      </span>
                    </div>
                    <p className="font-body text-body-md text-slate">
                      Issued Dec 7, 2026 · Paid Dec 7, 2026
                    </p>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="font-label text-label-sm text-slate block">
                      Amount paid
                    </span>
                    <span className="font-headline text-headline-md text-midnight-navy tabular-nums">
                      $4,850.00
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-md">
                  <div className="flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-slate uppercase">
                      From
                    </span>
                    <p className="font-title text-title-md text-midnight-navy">
                      Northstar Design Co.
                    </p>
                    <p className="font-body text-body-md text-slate">
                      billing@northstardesign.co
                    </p>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <span className="font-label text-label-sm text-slate uppercase">
                      Bill to
                    </span>
                    <p className="font-title text-title-md text-midnight-navy">
                      Acme Studio LLC
                    </p>
                    <p className="font-body text-body-md text-slate">
                      accounts@acmestudio.com
                    </p>
                  </div>
                </div>

                <div className="rounded bg-cool-white border border-light-slate overflow-hidden">
                  <div className="grid grid-cols-12 px-md py-sm border-b border-light-slate text-on-draft-container gap-xs">
                    <span className="col-span-6 font-label text-label-sm uppercase">
                      Description
                    </span>
                    <span className="col-span-2 font-label text-label-sm uppercase text-right">
                      Qty
                    </span>
                    <span className="col-span-4 font-label text-label-sm uppercase text-right">
                      Amount
                    </span>
                  </div>
                  <div className="divide-y divide-light-slate bg-white">
                    {HERO_LINE_ITEMS.map((item) => (
                      <div
                        key={item.desc}
                        className="grid grid-cols-12 px-md py-sm items-center gap-xs"
                      >
                        <span className="col-span-6 font-body text-body-md text-dark-navy">
                          {item.desc}
                        </span>
                        <span className="col-span-2 font-mono text-mono-md text-slate text-right tabular-nums">
                          {item.qty}
                        </span>
                        <span className="col-span-4 font-mono text-mono-md text-midnight-navy text-right tabular-nums">
                          {item.amt}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex flex-wrap items-end justify-between gap-md pt-sm border-t border-light-slate">
                  <div className="flex flex-col gap-xs">
                    <svg
                      width="144"
                      height="36"
                      viewBox="0 0 144 36"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                      aria-label="Digital signature of Elena Vance"
                    >
                      <path
                        d="M6 27C14 11 22 7 25 22C27 30 33 13 38 14C42 15 41 25 46 24C52 23 58 10 63 18C67 24 72 17 77 18C84 19 92 14 102 16C112 18 124 14 138 15"
                        stroke="#041934"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                    <span className="font-label text-label-sm text-slate">
                      Signed by Elena Vance · Dec 7, 2026
                    </span>
                  </div>

                  <div className="text-left sm:text-right">
                    <span className="font-label text-label-sm text-slate block">
                      Total (USD)
                    </span>
                    <span className="font-headline text-title-lg text-midnight-navy tabular-nums">
                      $4,850.00
                    </span>
                  </div>
                </div>
              </article>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section
          id="features"
          className="landing-section-pad bg-white border-y border-light-slate"
        >
          <div className="landing-container flex flex-col gap-xl">
            <div className="max-w-[min(100%,672px)] flex flex-col gap-sm">
              <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
                Everything you need to send invoices with confidence
              </h2>
              <p className="font-body text-body-lg text-slate">
                Thoughtful defaults and focused tools that turn billing from a weekly
                chore into a two-minute routine.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-lg items-stretch">
              {FEATURES.map((feature) => {
                const Icon = feature.icon;
                return (
                  <article
                    key={feature.title}
                    className="bg-cool-white rounded-md border border-light-slate p-lg flex flex-col gap-md h-full"
                  >
                    <div className="flex items-center justify-between gap-sm">
                      <div className="w-10 h-10 rounded bg-white border border-light-slate flex items-center justify-center text-electric-blue">
                        <Icon className="w-[22px] h-[22px]" aria-hidden="true" />
                      </div>
                      {feature.isAi && (
                        <span
                          role="status"
                          className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan text-midnight-navy"
                        >
                          <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                          <span className="font-label text-label-sm uppercase">AI</span>
                        </span>
                      )}
                    </div>
                    <h3 className="font-title text-title-lg text-midnight-navy">
                      {feature.title}
                    </h3>
                    <p className="font-body text-body-md text-on-draft-container">
                      {feature.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section id="how-it-works" className="landing-section-pad">
          <div className="landing-container flex flex-col gap-xl">
            <div className="max-w-[min(100%,672px)] flex flex-col gap-sm">
              <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
                From blank page to paid in three steps
              </h2>
              <p className="font-body text-body-lg text-on-draft-container">
                No steep learning curve or complex setup. Open InvoiceFlow and send your
                first invoice right away.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-lg items-stretch">
              {STEPS.map((item) => {
                const Icon = item.icon;
                return (
                  <article
                    key={item.step}
                    className="bg-white rounded-md border border-light-slate p-lg shadow-sm flex flex-col gap-md h-full"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-label text-label-md text-electric-blue">
                        {item.step}
                      </span>
                      <Icon
                        className="w-[22px] h-[22px] text-midnight-navy"
                        aria-hidden="true"
                      />
                    </div>
                    <h3 className="font-title text-title-lg text-midnight-navy">
                      {item.title}
                    </h3>
                    <p className="font-body text-body-md text-slate">
                      {item.description}
                    </p>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Pricing Section */}
        <section
          id="pricing"
          className="landing-section-pad bg-white border-y border-light-slate"
        >
          <div className="landing-container flex flex-col gap-xl">
            <div className="max-w-[min(100%,672px)] flex flex-col gap-sm">
              <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
                Simple, transparent pricing
              </h2>
              <p className="font-body text-body-lg text-slate">
                Start free with everything you need to send your first invoices, then
                upgrade as your client roster grows.
              </p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-lg items-stretch">
              {/* Free Plan */}
              <article className="bg-cool-white rounded-md border border-light-slate p-lg flex flex-col justify-between gap-lg h-full">
                <div className="flex flex-col gap-md">
                  <div className="flex items-center justify-between gap-sm">
                    <h3 className="font-title text-title-lg text-midnight-navy">Free</h3>
                    <span
                      role="status"
                      className="inline-flex items-center px-2.5 py-0.5 rounded-sm bg-draft-container text-on-draft-container border border-light-slate font-label text-label-sm uppercase"
                    >
                      FREE
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <div className="flex items-center gap-xs">
                      <span className="font-display text-display-lg text-midnight-navy tabular-nums">
                        $0
                      </span>
                      <span className="font-body text-body-md text-on-draft-container">
                        /month
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-on-draft-container">
                      ₹0 in India · Lifetime trial
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-draft-container">
                    For solo freelancers sending their first client invoices.
                  </p>
                  <ul className="flex flex-col gap-sm pt-sm border-t border-light-slate">
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>2 invoices (lifetime)</span>
                    </li>
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>2 templates</span>
                    </li>
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>Typed &amp; drawn signature</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/signup"
                  className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors font-label text-label-lg"
                >
                  Start free
                </Link>
              </article>

              {/* Pro Plan */}
              <article className="bg-white rounded-md border-2 border-electric-blue p-lg shadow-md flex flex-col justify-between gap-lg h-full">
                <div className="flex flex-col gap-md">
                  <div className="flex items-center justify-between gap-sm">
                    <h3 className="font-title text-title-lg text-midnight-navy">Pro</h3>
                    <span
                      role="status"
                      className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-light-primary-container text-light-on-primary-container font-label text-label-sm"
                    >
                      Most popular
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <div className="flex items-center gap-xs">
                      <span className="font-display text-display-lg text-midnight-navy tabular-nums">
                        $5
                      </span>
                      <span className="font-body text-body-md text-slate">/month</span>
                    </div>
                    <span className="font-label text-label-sm text-slate">
                      About ₹500/month in India
                    </span>
                  </div>
                  <p className="font-body text-body-md text-slate">
                    For active freelancers and studios billing clients every week.
                  </p>
                  <ul className="flex flex-col gap-sm pt-sm border-t border-light-slate">
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>Unlimited invoices</span>
                    </li>
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>All templates</span>
                    </li>
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>All signature types</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/signup"
                  className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors shadow-sm font-label text-label-lg"
                >
                  Start free
                </Link>
              </article>

              {/* Advanced Plan */}
              <article className="bg-cool-white rounded-md border border-light-slate p-lg flex flex-col justify-between gap-lg h-full">
                <div className="flex flex-col gap-md">
                  <div className="flex items-center justify-between gap-sm">
                    <h3 className="font-title text-title-lg text-midnight-navy">
                      Advanced
                    </h3>
                    <span
                      role="status"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-cyan text-midnight-navy"
                    >
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span className="font-label text-label-sm uppercase">AI</span>
                    </span>
                  </div>
                  <div className="flex flex-col gap-xs">
                    <div className="flex items-center gap-xs">
                      <span className="font-display text-display-lg text-midnight-navy tabular-nums">
                        $8
                      </span>
                      <span className="font-body text-body-md text-on-draft-container">
                        /month
                      </span>
                    </div>
                    <span className="font-label text-label-sm text-on-draft-container">
                      About ₹800/month in India
                    </span>
                  </div>
                  <p className="font-body text-body-md text-on-draft-container">
                    For growing small businesses automating invoice notes and terms.
                  </p>
                  <ul className="flex flex-col gap-sm pt-sm border-t border-light-slate">
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>Everything in Pro</span>
                    </li>
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>AI-written invoice notes</span>
                    </li>
                    <li className="flex items-center gap-sm font-body text-body-md text-dark-navy">
                      <Check className="w-[18px] h-[18px] text-electric-blue shrink-0" aria-hidden="true" />
                      <span>Smart payment-term suggestions</span>
                    </li>
                  </ul>
                </div>

                <Link
                  to="/signup"
                  className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue transition-colors font-label text-label-lg"
                >
                  Start free
                </Link>
              </article>
            </div>
          </div>
        </section>

        {/* About Section */}
        <section id="about" className="landing-section-pad">
          <div className="max-w-[min(100%,896px)] mx-auto bg-white rounded-md border border-light-slate p-lg md:p-xl shadow-sm flex flex-col gap-md">
            <h2 className="font-headline text-headline-lg text-midnight-navy text-balance">
              Built to help small businesses get paid faster
            </h2>
            <p className="font-body text-body-lg text-slate">
              Freelancers and small teams shouldn&apos;t have to wrestle with spreadsheets
              or enterprise accounting suites just to send a clear invoice. InvoiceFlow
              focuses on the essentials: crisp presentation, accurate totals, reliable
              PDFs, and clear payment tracking—so you spend less time chasing paperwork
              and more time doing great work.
            </p>
          </div>
        </section>
      </main>

      <PublicFooter />
    </div>
  );
}
