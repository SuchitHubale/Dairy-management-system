import { Outlet } from 'react-router-dom';
import Sidebar from '../components/layout/Sidebar';

export default function DashboardLayout() {
  return (
    <div className="flex h-screen bg-slate-50">
      {/* Fixed Sidebar */}
      <div className="fixed left-0 top-0 h-screen w-64 z-50">
        <Sidebar />
      </div>
      
      {/* Main content area with left margin for sidebar */}
      <div className="ml-64 flex h-screen flex-1 flex-col">
        {/* Content scrolls here */}
        <div className="flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </div>
    </div>
  );
}
