import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, MailCheck } from 'lucide-react';
import AuthBrandPanel from '../components/layout/AuthBrandPanel';
import { useAuth } from '../context/AuthContext';

export default function VerifyEmail() {
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp, resendOtp } = useAuth();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);

  async function handleVerify(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }

    setVerifying(true);
    try {
      await verifyOtp({ email: email.trim(), otp });
      navigate('/app', { replace: true });
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'That code is invalid or expired.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleResend() {
    setError('');
    setNotice('');
    setResending(true);
    try {
      const response = await resendOtp({ email: email.trim() });
      setOtp('');
      setNotice(response.message || 'If this email has an unverified account, a new code has been sent.');
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Could not send a new code. Please try again later.');
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="auth-split-layout bg-white text-dark-navy font-body">
      <AuthBrandPanel
        tagline="One quick check helps protect your InvoiceFlow account."
        footerNote="Verification codes expire after 10 minutes."
        badgeVariant="published"
      />

      <main className="auth-form-panel bg-white flex items-center justify-center">
        <div className="auth-form-container flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-sm text-electric-blue">
              <MailCheck className="w-6 h-6" aria-hidden="true" />
              <span className="font-label text-label-md">Email verification</span>
            </div>
            <h1 className="font-headline text-headline-lg text-midnight-navy">Enter your verification code</h1>
            <p className="font-body text-body-md text-slate">
              Enter the 6-digit code sent to your email. Verify successfully to sign in.
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded bg-light-error-container/50 border border-light-error/40 p-sm flex items-center gap-sm font-label text-label-sm text-light-on-error-container">
              <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div role="status" className="rounded border border-emerald-200 bg-emerald-50 p-sm font-label text-label-sm text-emerald-800">
              {notice}
            </div>
          )}

          <form onSubmit={handleVerify} className="flex flex-col gap-md">
            <label className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-midnight-navy">Email address</span>
              <input
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
                className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
              />
            </label>
            <label htmlFor="verify-email-otp" className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-midnight-navy">6-digit code</span>
              <input
                id="verify-email-otp"
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                required
                className="w-full px-3 py-3 rounded bg-white text-center text-2xl tracking-[0.5em] text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
              />
            </label>
            <button type="submit" disabled={verifying || otp.length !== 6} className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue shadow-sm">
              <span className="font-label text-label-lg">{verifying ? 'Verifying…' : 'Verify email'}</span>
            </button>
          </form>

          <button type="button" onClick={handleResend} disabled={resending || !email.trim()} className="font-label text-label-md text-electric-blue hover:text-bright-blue disabled:text-slate disabled:cursor-not-allowed">
            {resending ? 'Sending code…' : 'Resend code'}
          </button>

          <p className="font-body text-body-md text-slate text-center pt-sm border-t border-light-slate">
            <Link to="/login" className="font-label text-label-lg text-electric-blue hover:text-bright-blue">Return to login</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
