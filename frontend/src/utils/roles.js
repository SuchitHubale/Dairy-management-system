export const ROLES = {
  ADMIN: 'admin',
  BRANCH_MANAGER: 'branch_manager',
  EMPLOYEE: 'employee',
  FARMER: 'farmer',
  CUSTOMER: 'customer',
};

export const ROLE_LABELS = {
  [ROLES.ADMIN]: 'Admin',
  [ROLES.BRANCH_MANAGER]: 'Branch Manager',
  [ROLES.EMPLOYEE]: 'Employee',
  [ROLES.FARMER]: 'Farmer',
  [ROLES.CUSTOMER]: 'Customer',
};

/** Roles allowed on login form (all portal types) */
export const LOGIN_ROLES = Object.values(ROLES);

/** Public self-registration (matches backend SELF_REGISTER_ROLES) */
export const REGISTER_ROLES = [ROLES.FARMER, ROLES.CUSTOMER];

export const getDashboardPath = () => '/dashboard';

/** Route path → roles allowed */
export const ROUTE_PERMISSIONS = {
  '/dashboard': LOGIN_ROLES,
  '/farms': [ROLES.ADMIN],
  '/branches': [ROLES.ADMIN, ROLES.BRANCH_MANAGER],
  '/animals': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE],
  '/farmers': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE],
  '/milk-collection': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE, ROLES.FARMER],
  '/products': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.CUSTOMER],
  '/processing': [ROLES.ADMIN, ROLES.BRANCH_MANAGER],
  '/orders': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.CUSTOMER, ROLES.EMPLOYEE],
  '/customers': [ROLES.ADMIN, ROLES.BRANCH_MANAGER],
  '/inventory': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE],
  '/employees': [ROLES.ADMIN, ROLES.BRANCH_MANAGER],
  '/deliveries': [ROLES.ADMIN, ROLES.BRANCH_MANAGER, ROLES.EMPLOYEE],
  '/reports': [ROLES.ADMIN, ROLES.BRANCH_MANAGER],
  '/settings': LOGIN_ROLES,
};

export const NAV_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', roles: ROUTE_PERMISSIONS['/dashboard'] },
  { to: '/farms', label: 'Farms', roles: ROUTE_PERMISSIONS['/farms'] },
  { to: '/branches', label: 'Branches', roles: ROUTE_PERMISSIONS['/branches'] },
  { to: '/animals', label: 'Animals', roles: ROUTE_PERMISSIONS['/animals'] },
  { to: '/farmers', label: 'Farmers', roles: ROUTE_PERMISSIONS['/farmers'] },
  { to: '/milk-collection', label: 'Milk Collection', roles: ROUTE_PERMISSIONS['/milk-collection'] },
  { to: '/products', label: 'Products', roles: ROUTE_PERMISSIONS['/products'] },
  { to: '/processing', label: 'Processing', roles: ROUTE_PERMISSIONS['/processing'] },
  { to: '/inventory', label: 'Inventory', roles: ROUTE_PERMISSIONS['/inventory'] },
  { to: '/orders', label: 'Orders', roles: ROUTE_PERMISSIONS['/orders'] },
  { to: '/customers', label: 'Customers', roles: ROUTE_PERMISSIONS['/customers'] },
  { to: '/employees', label: 'Employees', roles: ROUTE_PERMISSIONS['/employees'] },
  { to: '/deliveries', label: 'Deliveries', roles: ROUTE_PERMISSIONS['/deliveries'] },
  { to: '/reports', label: 'Reports', roles: ROUTE_PERMISSIONS['/reports'] },
  { to: '/settings', label: 'Settings', roles: ROUTE_PERMISSIONS['/settings'] },
];

export const getNavItemsForRole = (role) =>
  NAV_ITEMS.filter((item) => item.roles.includes(role));

export const canAccessRoute = (role, pathname) => {
  const path = Object.keys(ROUTE_PERMISSIONS).find(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
  if (!path) return true;
  return ROUTE_PERMISSIONS[path]?.includes(role);
};

export const getDefaultRouteForRole = (role) => {
  if (canAccessRoute(role, '/dashboard')) return '/dashboard';
  const first = getNavItemsForRole(role)[0];
  return first?.to || '/login';
};
