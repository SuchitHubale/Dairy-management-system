import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { canAccessRoute, getDefaultRouteForRole } from '../utils/roles';
import Card from '../components/ui/Card';
import { ShieldAlert } from 'lucide-react';

export default function RoleProtectedRoute({ allowedRoles }) {
  const { user } = useSelector((state) => state.auth);
  const location = useLocation();
  const role = user?.role;

  if (allowedRoles && role && !allowedRoles.includes(role)) {
    return (
      <div className="flex flex-1 items-center justify-center p-8">
        <Card className="max-w-md text-center">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">Access denied</h2>
          <p className="mt-2 text-sm text-slate-500">
            Your role does not have permission to view this page.
          </p>
        </Card>
      </div>
    );
  }

  if (role && !canAccessRoute(role, location.pathname)) {
    return <Navigate to={getDefaultRouteForRole(role)} replace />;
  }

  return <Outlet />;
}
