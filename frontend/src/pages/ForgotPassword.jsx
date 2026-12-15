import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Mail } from 'lucide-react';
import api from '../api/axios';
import AuthBrandPanel from '../components/layout/AuthBrandPanel';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword() {
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState(location.state?.email || '');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [codeStep, setCodeStep] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (!codeStep || resendCountdown <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setResendCountdown((remaining) => Math.max(0, remaining - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [codeStep, resendCountdown]);

  async function handleRequestCode(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!EMAIL_REGEX.test(email.trim())) {
      setError('Enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/api/auth/forgot-password', { email: email.trim() });
      setCodeStep(true);
      setResendCountdown(60);
      setNotice(response.data?.message || 'If a verified account exists, a reset code has been sent.');
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'We could not send a reset code right now. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResetPassword(event) {
    event.preventDefault();
    setError('');
    setNotice('');
    if (!/^\d{6}$/.test(otp)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    if (newPassword.length < 6) {
      setError('Your new password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await api.post('/api/auth/reset-password', {
        email: email.trim(),
        otp,
        newPassword,
      });
      navigate('/login', {
        replace: true,
        state: { passwordResetMessage: response.data?.message || 'Password updated. You can now log in.' },
      });
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'We could not reset your password. Check the code and try again.'
      );
    } finally {
      setSubmitting(false);
    }
  }

  async function handleResendCode() {
    setError('');
    setNotice('');
    setResending(true);
    try {
      const response = await api.post('/api/auth/forgot-password', { email: email.trim() });
      setOtp('');
      setResendCountdown(60);
      setNotice(response.data?.message || 'If a verified account exists, a new reset code has been sent.');
    } catch (requestError) {
      setError(
        requestError.response?.data?.message ||
          'We could not resend the code right now. Please try again.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="auth-split-layout bg-white text-dark-navy font-body">
      <AuthBrandPanel
        tagline="Secure access to your InvoiceFlow workspace."
        footerNote="Password reset codes expire after 10 minutes."
        badgeVariant="published"
      />
      <main className="auth-form-panel bg-white flex items-center justify-center">
        <div className="auth-form-container flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <div className="flex items-center gap-sm text-electric-blue">
              <Mail className="w-6 h-6" aria-hidden="true" />
              <span className="font-label text-label-md">Account recovery</span>
            </div>
            <h1 className="font-headline text-headline-lg text-midnight-navy">
              {codeStep ? 'Reset your password' : 'Forgot your password?'}
            </h1>
            <p className="font-body text-body-md text-slate">
              {codeStep
                ? `Enter the 6-digit code sent to ${email} and choose a new password.`
                : 'Enter your account email and we’ll send a reset code if a verified account exists.'}
            </p>
          </div>

          {error && (
            <div role="alert" className="rounded bg-light-error-container/50 border border-light-error/40 p-sm flex items-center gap-sm font-label text-label-sm text-light-on-error-container">
              <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
              <span>{error}</span>
            </div>
          )}
          {notice && (
            <div role="status" className="rounded border border-blue-200 bg-blue-50 p-sm font-body text-body-sm text-dark-navy">
              {notice}
            </div>
          )}

          {!codeStep ? (
            <form onSubmit={handleRequestCode} className="flex flex-col gap-md">
              <label className="flex flex-col gap-xs w-full">
                <span className="font-label text-label-md text-midnight-navy">Email address</span>
                <input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  autoComplete="email"
                  required
                  className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                />
              </label>
              <button type="submit" disabled={submitting} className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue shadow-sm">
                <span className="font-label text-label-lg">{submitting ? 'Sending code…' : 'Send reset code'}</span>
              </button>
            </form>
          ) : (
            <div className="flex flex-col gap-md">
              <form onSubmit={handleResetPassword} className="flex flex-col gap-md">
                <label htmlFor="reset-otp" className="flex flex-col gap-xs w-full">
                  <span className="font-label text-label-md text-midnight-navy">Enter 6-Digit OTP Code</span>
                  <input
                    id="reset-otp"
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
                <label htmlFor="reset-new-password" className="flex flex-col gap-xs w-full">
                  <span className="font-label text-label-md text-midnight-navy">Enter New Password</span>
                  <input
                    id="reset-new-password"
                    type="password"
                    value={newPassword}
                    onChange={(event) => setNewPassword(event.target.value)}
                    autoComplete="new-password"
                    minLength={6}
                    required
                    className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                  />
                </label>
                <button type="submit" disabled={submitting || otp.length !== 6 || newPassword.length < 6} className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue shadow-sm">
                  <span className="font-label text-label-lg">{submitting ? 'Updating password…' : 'Reset Password'}</span>
                </button>
              </form>
              <button type="button" onClick={handleResendCode} disabled={resending || resendCountdown > 0} className="font-label text-label-md text-electric-blue hover:text-bright-blue disabled:text-slate disabled:cursor-not-allowed">
                {resending ? 'Sending code…' : resendCountdown > 0 ? `Resend Code in ${resendCountdown}s` : 'Resend Code'}
              </button>
              <button type="button" onClick={() => { setCodeStep(false); setOtp(''); setNewPassword(''); setError(''); setNotice(''); }} className="font-body text-body-sm text-slate hover:text-midnight-navy">
                Use a different email address
              </button>
            </div>
          )}

          <p className="font-body text-body-md text-slate text-center pt-sm border-t border-light-slate">
            Remembered your password?{' '}
            <Link to="/login" className="font-label text-label-lg text-electric-blue hover:text-bright-blue">Log in</Link>
          </p>
        </div>
      </main>
    </div>
  );
}
