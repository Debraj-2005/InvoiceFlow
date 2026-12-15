import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import AuthBrandPanel from '../components/layout/AuthBrandPanel';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const COUNTRY_OPTIONS = [
  { code: 'IN', label: 'India (INR)' },
  { code: 'PK', label: 'Pakistan (PKR)' },
  { code: 'BD', label: 'Bangladesh (BDT)' },
  { code: 'US', label: 'United States (USD)' },
  { code: 'GB', label: 'United Kingdom (GBP)' },
  { code: 'AE', label: 'United Arab Emirates (AED)' },
  { code: 'CA', label: 'Canada (CAD)' },
  { code: 'AU', label: 'Australia (AUD)' },
  { code: 'DE', label: 'Germany (EUR)' },
  { code: 'FR', label: 'France (EUR)' },
  { code: 'NL', label: 'Netherlands (EUR)' },
];

export default function Signup() {
  const { isAuthenticated, loading, signup, verifyOtp, resendOtp } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [country, setCountry] = useState('IN');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [notice, setNotice] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCountdown, setResendCountdown] = useState(0);

  useEffect(() => {
    if (!otpSent || resendCountdown <= 0) return undefined;
    const timer = window.setTimeout(() => {
      setResendCountdown((remaining) => Math.max(0, remaining - 1));
    }, 1000);
    return () => window.clearTimeout(timer);
  }, [otpSent, resendCountdown]);

  if (!loading && isAuthenticated) {
    return <Navigate to="/app" replace />;
  }

  function validate() {
    const errors = {};
    if (!name.trim()) {
      errors.name = 'Enter your full name';
    }
    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Enter a valid email address';
    }
    if (password.length < 6) {
      errors.password = 'Password must be at least 6 characters';
    }
    if (!country) {
      errors.country = 'Select your country';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    setNotice('');

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      const result = await signup({
        name: name.trim(),
        email: email.trim(),
        password,
        country,
      });
      setEmail(result.email || email.trim());
      setOtpSent(true);
      setResendCountdown(60);
      setNotice('A verification code has been sent to your email.');
    } catch (error) {
      if (!error.response) {
        setServerError(
          'Cannot reach the backend server. Check that VITE_API_URL is reachable and the server is running.'
        );
      } else {
        setServerError(
          error.response?.data?.message || 'Unable to create account. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function handleVerifyOtp(event) {
    event.preventDefault();
    setServerError('');
    setNotice('');
    if (!/^\d{6}$/.test(otp)) {
      setServerError('Enter the 6-digit code from your email.');
      return;
    }
    setVerifying(true);
    try {
      await verifyOtp({ email: email.trim(), otp });
      navigate('/app', { replace: true });
    } catch (error) {
      setServerError(
        error.response?.data?.message || 'We could not verify that code. Please try again.'
      );
    } finally {
      setVerifying(false);
    }
  }

  async function handleResendOtp() {
    setServerError('');
    setNotice('');
    setResending(true);
    try {
      await resendOtp({ email: email.trim() });
      setOtp('');
      setResendCountdown(60);
      setNotice('A new code has been sent to your email.');
    } catch (error) {
      setServerError(
        error.response?.data?.message || 'We could not resend the code. Please try again.'
      );
    } finally {
      setResending(false);
    }
  }

  return (
    <div className="auth-split-layout bg-white text-dark-navy font-body">
      <AuthBrandPanel
        tagline="Send your first professional invoice in under two minutes."
        footerNote="Start with 2 free invoices · No credit card required."
        badgeVariant="published"
      />

      <main className="auth-form-panel bg-white flex items-center justify-center">
        <div className="auth-form-container flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-headline-lg text-midnight-navy">
              {otpSent ? 'Verify your email' : 'Create your free account'}
            </h1>
            <p className="font-body text-body-md text-slate">
              {otpSent
                ? 'Enter the 6-digit code sent to your inbox.'
                : 'Set up your business profile in seconds and start billing clients.'}
            </p>
          </div>

          {serverError && (
            <div
              role="alert"
              className="rounded bg-light-error-container/50 border border-light-error/40 p-sm flex items-center gap-sm font-label text-label-sm text-light-on-error-container"
            >
              <AlertCircle className="w-4 h-4 text-light-error shrink-0" aria-hidden="true" />
              <span>{serverError}</span>
            </div>
          )}

          {notice && (
            <div
              role="status"
              className="rounded border border-emerald-200 bg-emerald-50 p-sm font-label text-label-sm text-emerald-800"
            >
              {notice}
            </div>
          )}

          {!otpSent ? (
            <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
            <label className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-midnight-navy">Full name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: '' }));
                  }
                }}
                placeholder="Elena Vance"
                autoComplete="name"
                aria-invalid={Boolean(fieldErrors.name)}
                aria-describedby={fieldErrors.name ? 'signup-name-error' : undefined}
                className={`w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.name
                    ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                    : 'border-light-slate focus:border-electric-blue focus:ring-electric-blue/20'
                }`}
              />
              {fieldErrors.name && (
                <span
                  id="signup-name-error"
                  role="alert"
                  className="font-label text-label-sm text-light-error flex items-center gap-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.name}</span>
                </span>
              )}
            </label>

            <label className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-midnight-navy">Work email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) {
                    setFieldErrors((prev) => ({ ...prev, email: '' }));
                  }
                }}
                placeholder="you@company.com"
                inputMode="email"
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'signup-email-error' : undefined}
                className={`w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.email
                    ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                    : 'border-light-slate focus:border-electric-blue focus:ring-electric-blue/20'
                }`}
              />
              {fieldErrors.email && (
                <span
                  id="signup-email-error"
                  role="alert"
                  className="font-label text-label-sm text-light-error flex items-center gap-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.email}</span>
                </span>
              )}
            </label>

            <div className="flex flex-col gap-xs w-full">
              <label
                htmlFor="signup-password"
                className="font-label text-label-md text-midnight-navy"
              >
                Password
              </label>
              <div className="relative flex items-center">
                <input
                  id="signup-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                  minLength={6}
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'signup-password-error' : undefined
                  }
                  className={`w-full pl-3 pr-10 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border focus:outline-none focus:ring-2 transition-colors ${
                    fieldErrors.password
                      ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                      : 'border-light-slate focus:border-electric-blue focus:ring-electric-blue/20'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-2.5 text-slate hover:text-midnight-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue rounded p-0.5"
                >
                  {showPassword ? (
                    <EyeOff className="w-[18px] h-[18px]" aria-hidden="true" />
                  ) : (
                    <Eye className="w-[18px] h-[18px]" aria-hidden="true" />
                  )}
                </button>
              </div>
              {fieldErrors.password && (
                <span
                  id="signup-password-error"
                  role="alert"
                  className="font-label text-label-sm text-light-error flex items-center gap-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.password}</span>
                </span>
              )}
            </div>

            <label className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-midnight-navy">Country</span>
              <select
                value={country}
                onChange={(e) => setCountry(e.target.value)}
                className="w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20 transition-colors"
              >
                {COUNTRY_OPTIONS.map((item) => (
                  <option key={item.code} value={item.code}>
                    {item.label}
                  </option>
                ))}
              </select>
            </label>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm mt-xs"
            >
              <span className="font-label text-label-lg">
                {submitting ? 'Creating account...' : 'Create free account'}
              </span>
            </button>
          </form>
          ) : (
            <form onSubmit={handleVerifyOtp} noValidate className="flex flex-col gap-md">
              <div className="flex flex-col gap-xs">
                <p className="font-body text-body-md text-slate">
                  We sent a code to <strong>{email}</strong>. It expires in 10 minutes.
                </p>
              </div>
              <label htmlFor="signup-otp" className="flex flex-col gap-xs w-full">
                <span className="font-label text-label-md text-midnight-navy">Verification code</span>
                <input
                  id="signup-otp"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  value={otp}
                  onChange={(event) => setOtp(event.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="000000"
                  aria-label="6-digit verification code"
                  className="w-full px-3 py-3 rounded bg-white text-center text-2xl tracking-[0.5em] text-dark-navy placeholder:text-slate border border-light-slate focus:border-electric-blue focus:outline-none focus:ring-2 focus:ring-electric-blue/20"
                />
              </label>
              <button
                type="submit"
                disabled={verifying || otp.length !== 6}
                className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm"
              >
                <span className="font-label text-label-lg">{verifying ? 'Verifying...' : 'Verify email'}</span>
              </button>
              <button
                type="button"
                onClick={handleResendOtp}
                disabled={resending || resendCountdown > 0}
                className="font-label text-label-md text-electric-blue hover:text-bright-blue disabled:text-slate disabled:cursor-not-allowed"
              >
                {resending ? 'Sending code...' : resendCountdown > 0 ? `Resend code in ${resendCountdown}s` : 'Resend code'}
              </button>
              <button
                type="button"
                onClick={() => { setOtpSent(false); setOtp(''); setServerError(''); setNotice(''); }}
                className="font-body text-body-sm text-slate hover:text-midnight-navy"
              >
                Use a different email address
              </button>
            </form>
          )}

          <p className="font-body text-body-md text-slate text-center pt-sm border-t border-light-slate">
            Already have an account?{' '}
            <Link
              to="/login"
              className="font-label text-label-lg text-electric-blue hover:text-bright-blue transition-colors"
            >
              Log in
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
