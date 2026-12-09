import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Guards logged-in routes. Waits for initial /api/auth/me check on page reload,
 * then redirects unauthenticated users to /login.
 */
export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-dvh bg-cool-white flex items-center justify-center p-md">
        <div className="w-full max-w-[min(100%,384px)] bg-white rounded-md border border-light-slate p-lg shadow-sm flex flex-col gap-md">
          <div className="h-5 w-36 rounded-sm bg-light-slate animate-pulse" />
          <div className="h-4 w-full rounded-sm bg-cool-white animate-pulse" />
          <div className="h-4 w-2/3 rounded-sm bg-cool-white animate-pulse" />
          <p className="font-body text-body-md text-on-draft-container">
            Restoring your InvoiceFlow session...
          </p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
