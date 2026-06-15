import { useSelector } from 'react-redux';
import Header from '../../components/layout/Header';
import {
  AdminAnalytics,
  EmployeeAnalytics,
  FarmerAnalytics,
  CustomerAnalytics,
} from '../../components/dashboard/DashboardAnalytics';
import { ROLES, ROLE_LABELS } from '../../utils/roles';

const subtitles = {
  [ROLES.ADMIN]: 'Full system overview and analytics',
  [ROLES.BRANCH_MANAGER]: 'Branch operations and performance',
  [ROLES.EMPLOYEE]: 'Daily operations and milk collection',
  [ROLES.FARMER]: 'Your milk submissions and payments',
  [ROLES.CUSTOMER]: 'Orders, deliveries, and purchases',
};

export default function RoleDashboard() {
  const { user } = useSelector((state) => state.auth);
  const role = user?.role || ROLES.EMPLOYEE;

  const renderAnalytics = () => {
    switch (role) {
      case ROLES.ADMIN:
        return <AdminAnalytics showProfit />;
      case ROLES.BRANCH_MANAGER:
        return <AdminAnalytics showProfit={false} />;
      case ROLES.EMPLOYEE:
        return <EmployeeAnalytics />;
      case ROLES.FARMER:
        return <FarmerAnalytics />;
      case ROLES.CUSTOMER:
        return <CustomerAnalytics />;
      default:
        return <EmployeeAnalytics />;
    }
  };

  return (
    <>
      <Header
        title={`${ROLE_LABELS[role] || 'User'} Dashboard`}
        subtitle={subtitles[role]}
      />
      <main className="flex-1 overflow-y-auto p-8">{renderAnalytics()}</main>
    </>
  );
}
