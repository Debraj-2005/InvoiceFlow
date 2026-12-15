import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Eye, EyeOff } from 'lucide-react';
import AuthBrandPanel from '../components/layout/AuthBrandPanel';
import { useAuth } from '../context/AuthContext';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Login() {
  const { isAuthenticated, loading, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [needsVerification, setNeedsVerification] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (!loading && isAuthenticated) {
    const redirectTo = location.state?.from?.pathname || '/app';
    return <Navigate to={redirectTo} replace />;
  }

  function validate() {
    const errors = {};
    if (!EMAIL_REGEX.test(email.trim())) {
      errors.email = 'Enter a valid email address (e.g. elena@northstardesign.co)';
    }
    if (!password) {
      errors.password = 'Enter your password';
    }
    return errors;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setServerError('');
    setNeedsVerification(false);

    const errors = validate();
    setFieldErrors(errors);
    if (Object.keys(errors).length > 0) {
      return;
    }

    setSubmitting(true);
    try {
      await login({ email: email.trim(), password });
      const redirectTo = location.state?.from?.pathname || '/app';
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setNeedsVerification(error.response?.data?.code === 'EMAIL_NOT_VERIFIED');
      if (!error.response) {
        setServerError(
          'Cannot reach the backend server. Check that VITE_API_URL is reachable and the server is running.'
        );
      } else {
        setServerError(
          error.response?.data?.message || 'Unable to log in. Please try again.'
        );
      }
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="auth-split-layout bg-white text-dark-navy font-body">
      <AuthBrandPanel
        tagline="Clean, client-ready invoicing for freelancers and small businesses."
        footerNote="Trusted by over 12,000 independent studios and small businesses."
        badgeVariant="paid"
      />

      <main className="auth-form-panel bg-white flex items-center justify-center">
        <div className="auth-form-container flex flex-col gap-lg">
          <div className="flex flex-col gap-xs">
            <h1 className="font-headline text-headline-lg text-midnight-navy">
              Welcome back
            </h1>
            <p className="font-body text-body-md text-slate">
              Log in to your InvoiceFlow workspace to manage drafts and track payments.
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

          {location.state?.passwordResetMessage && !serverError && (
            <div role="status" className="rounded border border-emerald-200 bg-emerald-50 p-sm font-label text-label-sm text-emerald-800">
              {location.state.passwordResetMessage}
            </div>
          )}

          {needsVerification && (
            <Link
              to="/verify-email"
              state={{ email }}
              className="font-label text-label-md text-electric-blue hover:text-bright-blue"
            >
              Enter your verification code or request a new one
            </Link>
          )}

          <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-md">
            <label className="flex flex-col gap-xs w-full">
              <span className="font-label text-label-md text-midnight-navy">
                Email address
              </span>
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
                aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
                className={`w-full px-3 py-2 rounded bg-white text-body-md text-dark-navy placeholder:text-slate border focus:outline-none focus:ring-2 transition-colors ${
                  fieldErrors.email
                    ? 'border-light-error focus:border-light-error focus:ring-light-error/20'
                    : 'border-light-slate focus:border-electric-blue focus:ring-electric-blue/20'
                }`}
              />
              {fieldErrors.email && (
                <span
                  id="login-email-error"
                  role="alert"
                  className="font-label text-label-sm text-light-error flex items-center gap-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.email}</span>
                </span>
              )}
            </label>

            <div className="flex flex-col gap-xs w-full">
              <div className="flex items-center justify-between gap-sm">
                <label
                  htmlFor="login-password"
                  className="font-label text-label-md text-midnight-navy"
                >
                  Password
                </label>

                <Link
                  to="/forgot-password"
                  state={{ email }}
                  className="font-label text-label-sm text-electric-blue hover:text-bright-blue rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue"
                >
                  Forgot password?
                </Link>
              </div>

              <div className="relative flex items-center">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (fieldErrors.password) {
                      setFieldErrors((prev) => ({ ...prev, password: '' }));
                    }
                  }}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  aria-invalid={Boolean(fieldErrors.password)}
                  aria-describedby={
                    fieldErrors.password ? 'login-password-error' : undefined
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
                  id="login-password-error"
                  role="alert"
                  className="font-label text-label-sm text-light-error flex items-center gap-xs"
                >
                  <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{fieldErrors.password}</span>
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full inline-flex items-center justify-center px-md py-sm rounded bg-electric-blue text-white hover:bg-bright-blue disabled:opacity-60 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-blue focus-visible:ring-offset-2 transition-colors shadow-sm mt-xs"
            >
              <span className="font-label text-label-lg">
                {submitting ? 'Logging in...' : 'Log in'}
              </span>
            </button>
          </form>

          <p className="font-body text-body-md text-slate text-center pt-sm border-t border-light-slate">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="font-label text-label-lg text-electric-blue hover:text-bright-blue transition-colors"
            >
              Sign up free
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
