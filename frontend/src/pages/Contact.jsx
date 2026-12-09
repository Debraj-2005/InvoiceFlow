import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Mail, MessageSquare } from 'lucide-react';
import PublicNavbar from '../components/layout/PublicNavbar';
import PublicFooter from '../components/layout/PublicFooter';

export default function Contact() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  function handleSubmit(event) {
    event.preventDefault();
    if (!name.trim() || !email.trim() || !message.trim()) return;
    setSubmitted(true);
    setName('');
    setEmail('');
    setMessage('');
  }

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
            <h1 className="font-headline text-headline-lg text-midnight-navy">
              Contact InvoiceFlow
            </h1>
            <p className="font-body text-body-lg text-on-draft-container">
              Questions about plans, invoices, or the demo? Reach out below and we will
              be happy to help.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-lg items-start">
            {/* Direct Support Info */}
            <section
              aria-label="Support details"
              className="md:col-span-5 bg-white rounded-md border border-light-slate p-lg shadow-sm flex flex-col gap-md"
            >
              <div className="w-10 h-10 rounded bg-cool-white border border-light-slate flex items-center justify-center text-electric-blue">
                <Mail className="w-5 h-5" aria-hidden="true" />
              </div>

              <div className="flex flex-col gap-xs">
                <h2 className="font-title text-title-lg text-midnight-navy">
                  Email support
                </h2>
                <p className="font-body text-body-md text-slate">
                  Send feedback, bug reports, or billing inquiries directly to our team.
                </p>
              </div>

              <dl className="flex flex-col gap-sm pt-sm border-t border-light-slate">
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-on-draft-container uppercase">
                    Support email
                  </dt>
                  <dd className="font-mono text-mono-md text-electric-blue">
                    support@invoiceflow.app
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-on-draft-container uppercase">
                    Support hours
                  </dt>
                  <dd className="font-body text-body-md text-dark-navy">
                    Mon–Fri · 9:00 AM – 6:00 PM IST
                  </dd>
                </div>
                <div className="flex flex-col gap-xs">
                  <dt className="font-label text-label-sm text-on-draft-container uppercase">
                    Typical reply
                  </dt>
                  <dd className="font-body text-body-md text-dark-navy">
                    Within 1–2 business days
                  </dd>
                </div>
              </dl>
            </section>

            {/* Static Contact Form */}
            <section
              aria-label="Send a message"
              className="md:col-span-7 bg-white rounded-md border border-light-slate p-lg shadow-sm flex flex-col gap-md"
            >
              <div className="flex items-center gap-sm">
                <MessageSquare className="w-5 h-5 text-electric-blue" aria-hidden="true" />
                <h2 className="font-title text-title-lg text-midnight-navy">
                  Send a message
                </h2>
              </div>

              {submitted ? (
                <div
                  role="status"
                  className="rounded bg-cool-white border border-light-slate p-lg text-center flex flex-col items-center gap-sm"
                >
                  <span className="w-10 h-10 rounded-full bg-success-container text-on-success-container flex items-center justify-center">
                    <CheckCircle2 className="w-5 h-5" aria-hidden="true" />
                  </span>
                  <h3 className="font-title text-title-md text-midnight-navy">
                    Message received
                  </h3>
                  <p className="font-body text-body-md text-on-draft-container max-w-sm">
                    Thanks for reaching out. This static contact page confirms your note
                    in the demo UI—for direct help, email support@invoiceflow.app.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSubmitted(false)}
                    className="inline-flex items-center justify-center px-md py-sm rounded bg-white text-electric-blue border border-electric-blue hover:bg-light-primary-container/40 font-label text-label-md mt-xs"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="flex flex-col gap-md">
                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Your name
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Sharma"
                      className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Email address
                    </span>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="you@company.com"
                      className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                    />
                  </label>

                  <label className="flex flex-col gap-xs">
                    <span className="font-label text-label-md text-midnight-navy">
                      Message
                    </span>
                    <textarea
                      rows={4}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Tell us how we can help..."
                      className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                    />
                  </label>

                  <button
                    type="submit"
                    className="w-full sm:w-auto sm:self-end inline-flex items-center justify-center px-lg py-sm rounded bg-electric-blue text-white hover:bg-bright-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm font-label text-label-lg"
                  >
                    Send message
                  </button>
                </form>
              )}
            </section>
          </div>
        </div>
      </main>

      <PublicFooter />
    </div>
  );
}
