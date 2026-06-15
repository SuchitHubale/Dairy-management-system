import { Outlet, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { Milk } from 'lucide-react';

export default function AuthLayout() {
  const { token } = useSelector((state) => state.auth);

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden flex-1 flex-col justify-between bg-white p-12 lg:flex">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-brand-600 text-white">
            <Milk className="h-6 w-6" />
          </div>
          <span className="text-lg font-semibold text-slate-900">Dairy Management</span>
        </div>

        <div className="max-w-md">
          <h2 className="text-3xl font-bold tracking-tight text-slate-900">
            Run your dairy operations with clarity
          </h2>
          <p className="mt-4 text-slate-500 leading-relaxed">
            Track farms, milk collection, farmers, inventory, and sales — all in one
            clean dashboard built for modern dairy businesses.
          </p>
        </div>

        <p className="text-sm text-slate-400">© {new Date().getFullYear()} Dairy Management System</p>
      </div>

      <div className="flex flex-1 items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white">
              <Milk className="h-5 w-5" />
            </div>
            <span className="font-semibold text-slate-900">DairyMS</span>
          </div>
          <Outlet />
        </div>
      </div>
    </div>
  );
}
