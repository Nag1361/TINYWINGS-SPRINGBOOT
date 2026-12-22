import { Link, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/useAuth';

function SessionSpinner() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-cream text-ink">
      <div className="flex flex-col items-center gap-3">
        <div
          className="h-9 w-9 rounded-full border-3 border-sage-200 border-t-sage-600 animate-spin"
          aria-hidden="true"
        />
        <p className="text-sm font-medium text-muted">Loading Tiny Wings...</p>
      </div>
    </div>
  );
}

export function ProtectedRoute() {
  const { user, isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <SessionSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user?.role === 'ADMIN') {
    return <Navigate to="/admin" replace />;
  }

  return <Outlet />;
}

export function AdminRoute() {
  const { user, isAuthenticated, isBootstrapping } = useAuth();
  const location = useLocation();

  if (isBootstrapping) {
    return <SessionSpinner />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  if (user?.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-[#F8F3EA] flex items-center justify-center px-4">
        <div className="max-w-md w-full rounded-3xl bg-[#FFFCF7] border border-sage-200 p-8 text-center space-y-4 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-red-700">403 · Access Denied</p>
          <h1 className="font-display text-2xl text-ink">Administrator Access Required</h1>
          <p className="text-sm text-muted">
            Parent accounts cannot access platform administration endpoints or pages.
          </p>
          <Link
            to="/dashboard"
            className="inline-flex items-center justify-center rounded-xl bg-sage-700 px-5 py-2.5 text-sm font-semibold text-[#FFFCF7] hover:bg-sage-800"
          >
            Return to Family Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return <Outlet />;
}

export function PublicOnlyRoute() {
  const location = useLocation();
  const { user, isAuthenticated, isBootstrapping } = useAuth();

  if (isBootstrapping) {
    return <SessionSpinner />;
  }

  if (isAuthenticated) {
    const from = location.state?.from;
    const path = from?.pathname || '';
    const admin = user?.role === 'ADMIN';
    const canReturn = /^\/[a-z0-9][a-z0-9/-]*$/i.test(path) &&
      !['/login','/register'].includes(path) && admin === path.startsWith('/admin');
    const dest = canReturn ? { pathname: path, search: from.search } : admin ? '/admin' : '/dashboard';
    return <Navigate to={dest} replace />;
  }

  return <Outlet />;
}
