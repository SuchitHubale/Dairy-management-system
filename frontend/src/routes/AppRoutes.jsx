import { Routes, Route, Navigate } from 'react-router-dom';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import ProtectedRoute from './ProtectedRoute';
import RoleProtectedRoute from './RoleProtectedRoute';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import RoleDashboard from '../pages/dashboard/RoleDashboard';
import FarmsPage from '../pages/farms/FarmsPage';
import BranchesPage from '../pages/branches/BranchesPage';
import AnimalsPage from '../pages/animals/AnimalsPage';
import FarmersPage from '../pages/farmers/FarmersPage';
import MilkCollectionPage from '../pages/milk-collection/MilkCollectionPage';
import ProductsPage from '../pages/products/ProductsPage';
import ProcessingPage from '../pages/processing/ProcessingPage';
import InventoryPage from '../pages/inventory/InventoryPage';
import OrdersPage from '../pages/orders/OrdersPage';
import CustomersPage from '../pages/customers/CustomersPage';
import EmployeesPage from '../pages/employees/EmployeesPage';
import DeliveriesPage from '../pages/deliveries/DeliveriesPage';
import ReportsPage from '../pages/reports/ReportsPage';
import SettingsPage from '../pages/settings/SettingsPage';

export default function AppRoutes() {
  return (
    <Routes>
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route element={<DashboardLayout />}>
          <Route element={<RoleProtectedRoute />}>
            <Route path="/dashboard" element={<RoleDashboard />} />
            <Route path="/farms" element={<FarmsPage />} />
            <Route path="/branches" element={<BranchesPage />} />
            <Route path="/animals" element={<AnimalsPage />} />
            <Route path="/farmers" element={<FarmersPage />} />
            <Route path="/milk-collection" element={<MilkCollectionPage />} />
            <Route path="/products" element={<ProductsPage />} />
            <Route path="/processing" element={<ProcessingPage />} />
            <Route path="/inventory" element={<InventoryPage />} />
            <Route path="/orders" element={<OrdersPage />} />
            <Route path="/customers" element={<CustomersPage />} />
            <Route path="/employees" element={<EmployeesPage />} />
            <Route path="/deliveries" element={<DeliveriesPage />} />
            <Route path="/reports" element={<ReportsPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
}
