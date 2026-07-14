import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth';
import { PATHS, roleHome } from '@/constants/routes';

/** Requires a session; bounces to login remembering where the user was going. */
export function ProtectedRoute() {
  const { isAuthenticated } = useAuth();
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to={PATHS.login} state={{ from: location.pathname }} replace />;
  }
  return <Outlet />;
}

/** Wraps one role's subtree — other roles are redirected to their own home. */
export function RoleGuard({ role }) {
  const { role: sessionRole } = useAuth();

  if (sessionRole !== role) {
    return <Navigate to={roleHome(sessionRole)} replace />;
  }
  return <Outlet />;
}

/** `/app` index — forwards to the signed-in role's dashboard. */
export function RoleHomeRedirect() {
  const { role } = useAuth();
  return <Navigate to={roleHome(role)} replace />;
}
