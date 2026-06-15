import KpiCard from './KpiCard';
import MilkChart from './MilkChart';
import MonthlyRevenueChart from './MonthlyRevenueChart';
import ProductSalesChart from './ProductSalesChart';
import FarmerPaymentsChart from './FarmerPaymentsChart';
import InventoryStatusChart from './InventoryStatusChart';
import ChartCard from './ChartCard';
import { Droplets, Users, UserCog, Truck, IndianRupee, TrendingUp } from 'lucide-react';

/** Full analytics — plan §9 (admin / branch manager) */
export function AdminAnalytics({ showProfit = true }) {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
        <KpiCard title="Total Milk Collected" value="3,340 L" change="+12% today" icon={Droplets} />
        <KpiCard title="Total Farmers" value="128" change="+4 this week" icon={Users} />
        <KpiCard title="Active Employees" value="42" change="All branches" icon={UserCog} />
        <KpiCard title="Pending Deliveries" value="17" change="5 due today" trend="down" icon={Truck} />
        {showProfit && (
          <KpiCard title="Monthly Profit" value="₹ 4.2L" change="+9% vs last month" icon={IndianRupee} />
        )}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <ChartCard
          title="Daily Milk Collection"
          subtitle="Liters collected this week"
          badge={
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
              <TrendingUp className="h-3.5 w-3.5" /> +8.2%
            </span>
          }
        >
          <MilkChart />
        </ChartCard>
        <ChartCard title="Monthly Revenue" subtitle="Revenue in lakhs (₹)">
          <MonthlyRevenueChart />
        </ChartCard>
        <ChartCard title="Product Sales" subtitle="Share by product">
          <ProductSalesChart />
        </ChartCard>
        <ChartCard title="Farmer Payments" subtitle="Weekly payouts (₹L)">
          <FarmerPaymentsChart />
        </ChartCard>
        <ChartCard title="Inventory Status" subtitle="Stock level %" className="lg:col-span-2">
          <InventoryStatusChart />
        </ChartCard>
      </div>
    </>
  );
}

export function EmployeeAnalytics() {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard title="Total Milk Collected" value="840 L" change="Your branch today" icon={Droplets} />
        <KpiCard title="Collections Logged" value="24" change="Today" icon={Users} />
        <KpiCard title="Pending Deliveries" value="3" change="Assigned to you" trend="down" icon={Truck} />
      </div>
      <div className="mt-8">
        <ChartCard title="Daily Milk Collection" subtitle="Branch collection this week">
          <MilkChart />
        </ChartCard>
      </div>
    </>
  );
}

export function FarmerAnalytics() {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2">
        <KpiCard title="Total Milk Collected" value="186 L" change="Your submissions this month" icon={Droplets} />
        <KpiCard title="Payment Received" value="₹ 12,400" change="Last payout 3 days ago" icon={IndianRupee} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Daily Milk Collection" subtitle="Your daily submissions">
          <MilkChart />
        </ChartCard>
        <ChartCard title="Farmer Payments" subtitle="Your payment history">
          <FarmerPaymentsChart />
        </ChartCard>
      </div>
    </>
  );
}

export function CustomerAnalytics() {
  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        <KpiCard title="Pending Deliveries" value="2" change="In transit" trend="down" icon={Truck} />
        <KpiCard title="Orders This Month" value="8" change="2 active" icon={Users} />
        <KpiCard title="Monthly Spend" value="₹ 4,200" change="All products" icon={IndianRupee} />
      </div>
      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Product Sales" subtitle="Your purchase mix">
          <ProductSalesChart />
        </ChartCard>
        <ChartCard title="Monthly Revenue" subtitle="Your order value trend">
          <MonthlyRevenueChart />
        </ChartCard>
      </div>
    </>
  );
}
