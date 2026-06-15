import { NavLink } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  LayoutDashboard,
  Building2,
  GitBranch,
  PawPrint,
  Users,
  Droplets,
  Package,
  Factory,
  ShoppingCart,
  Warehouse,
  UserCircle,
  UserCog,
  Truck,
  BarChart3,
  Settings,
  Milk,
} from 'lucide-react';
import { getNavItemsForRole, ROLE_LABELS } from '../../utils/roles';

const iconMap = {
  Dashboard: LayoutDashboard,
  Farms: Building2,
  Branches: GitBranch,
  Animals: PawPrint,
  Farmers: Users,
  'Milk Collection': Droplets,
  Products: Package,
  Processing: Factory,
  Inventory: Warehouse,
  Orders: ShoppingCart,
  Customers: UserCircle,
  Employees: UserCog,
  Deliveries: Truck,
  Reports: BarChart3,
  Settings: Settings,
};

export default function Sidebar() {
  const { user } = useSelector((state) => state.auth);
  const navItems = getNavItemsForRole(user?.role);

  return (
    <aside className="flex h-screen w-full shrink-0 flex-col border-r border-slate-200 bg-white overflow-hidden">
      <div className="flex items-center gap-3 border-b border-slate-100 px-5 py-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white shadow-sm">
          <Milk className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold text-slate-900">DairyMS</p>
          <p className="text-xs text-slate-500">
            {ROLE_LABELS[user?.role] || 'Portal'}
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-0.5 overflow-y-auto px-3 py-4">
        {navItems.map(({ to, label }) => {
          const Icon = iconMap[label] || LayoutDashboard;
          return (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-brand-50 text-brand-700'
                    : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`
              }
            >
              <Icon className="h-[18px] w-[18px] shrink-0" />
              {label}
            </NavLink>
          );
        })}
      </nav>
    </aside>
  );
}
