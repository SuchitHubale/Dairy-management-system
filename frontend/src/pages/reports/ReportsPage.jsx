import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import Alert from '../../components/ui/Alert';
import Button from '../../components/ui/Button';
import KpiCard from '../../components/dashboard/KpiCard';
import ChartCard from '../../components/dashboard/ChartCard';
import LiveMilkChart from '../../components/dashboard/LiveMilkChart';
import MonthlyRevenueChart from '../../components/dashboard/MonthlyRevenueChart';
import ProductSalesChart from '../../components/dashboard/ProductSalesChart';
import InventoryStatusChart from '../../components/dashboard/InventoryStatusChart';
import {
  Droplets,
  Users,
  UserCog,
  Truck,
  IndianRupee,
  Package,
} from 'lucide-react';
import * as reportsApi from '../../api/reportsApi';
import { getApiError } from '../../utils/apiError';

export default function ReportsPage() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await reportsApi.getDashboardReport();
      setReport(data.data);
    } catch (err) {
      setError(getApiError(err));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const kpis = report?.kpis;
  const productChartData =
    report?.charts?.productSales?.map((p) => ({
      name: p.name || 'Unknown',
      value: p.quantity || 1,
    })) || [];

  const inventoryChartData =
    report?.lowStockProducts?.length > 0
      ? report.lowStockProducts.map((p) => ({
          item: p.name?.slice(0, 12) || 'Item',
          stock: Math.round((p.stock / (p.minStockLevel || 1)) * 100),
        }))
      : [{ item: 'All OK', stock: 100 }];

  return (
    <>
      <Header
        title="Reports & Analytics"
        subtitle="Live data from your dairy operations"
      />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mb-6 flex justify-end">
          <Button variant="secondary" size="sm" onClick={load} disabled={loading}>
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        <Alert message={error} />

        {loading && !report ? (
          <div className="flex justify-center py-20">
            <div className="h-9 w-9 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          </div>
        ) : (
          report && (
            <>
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-5">
                <KpiCard
                  title="Total Milk Collected (today)"
                  value={`${kpis?.totalMilkCollected ?? 0} L`}
                  change={`${report.milkToday?.count ?? 0} collections`}
                  icon={Droplets}
                />
                <KpiCard
                  title="Total Farmers"
                  value={String(kpis?.totalFarmers ?? 0)}
                  icon={Users}
                />
                <KpiCard
                  title="Active Employees"
                  value={String(kpis?.activeEmployees ?? 0)}
                  icon={UserCog}
                />
                <KpiCard
                  title="Pending Deliveries"
                  value={String(kpis?.pendingDeliveries ?? 0)}
                  trend="down"
                  icon={Truck}
                />
                <KpiCard
                  title="Monthly Revenue"
                  value={`₹ ${(kpis?.monthlyRevenue ?? 0).toLocaleString()}`}
                  change={`${kpis?.monthlyOrders ?? 0} orders`}
                  icon={IndianRupee}
                />
              </div>

              <div className="mt-8 grid gap-6 lg:grid-cols-2">
                <ChartCard title="Daily Milk Collection" subtitle="Last 7 days (liters)">
                  <LiveMilkChart data={report.charts?.milkWeekly} />
                </ChartCard>
                <ChartCard title="Monthly Revenue" subtitle="Revenue trend (₹ lakhs)">
                  <MonthlyRevenueChart data={report.charts?.monthlyRevenueTrend} />
                </ChartCard>
                <ChartCard title="Product Sales" subtitle="This month by quantity">
                  {productChartData.length > 0 ? (
                    <ProductSalesChart data={productChartData} />
                  ) : (
                    <p className="py-12 text-center text-sm text-slate-500">No sales data yet</p>
                  )}
                </ChartCard>
                <ChartCard title="Inventory Status" subtitle="Low stock vs healthy">
                  <InventoryStatusChart data={inventoryChartData} />
                </ChartCard>
              </div>

              <div className="mt-8 grid gap-6 md:grid-cols-3">
                <Card>
                  <p className="text-sm text-slate-500">Monthly profit (est.)</p>
                  <p className="mt-1 text-2xl font-bold text-slate-900">
                    ₹ {(kpis?.monthlyProfit ?? 0).toLocaleString()}
                  </p>
                  <p className="mt-1 text-xs text-slate-400">Revenue − farmer milk payouts (today&apos;s rate)</p>
                </Card>
                <Card>
                  <p className="text-sm text-slate-500">Low stock items</p>
                  <p className="mt-1 text-2xl font-bold text-amber-600">
                    {kpis?.lowStockCount ?? 0}
                  </p>
                  {report.lowStockProducts?.length > 0 && (
                    <ul className="mt-2 text-xs text-slate-600">
                      {report.lowStockProducts.slice(0, 4).map((p) => (
                        <li key={p._id}>{p.name}: {p.stock} {p.unit}</li>
                      ))}
                    </ul>
                  )}
                </Card>
                <Card>
                  <p className="text-sm text-slate-500">System overview</p>
                  <ul className="mt-3 space-y-1 text-sm text-slate-700">
                    <li>Farms: {report.entityCounts?.farms ?? 0}</li>
                    <li>Branches: {report.entityCounts?.branches ?? 0}</li>
                    <li>Animals: {report.entityCounts?.animals ?? 0}</li>
                    <li>Products: {report.entityCounts?.products ?? 0}</li>
                  </ul>
                </Card>
              </div>

              {report.orderStats?.length > 0 && (
                <Card className="mt-8">
                  <h3 className="font-semibold text-slate-900">Orders this month by status</h3>
                  <div className="mt-4 flex flex-wrap gap-3">
                    {report.orderStats.map((s) => (
                      <span
                        key={s._id}
                        className="rounded-full bg-slate-100 px-3 py-1 text-sm capitalize text-slate-700"
                      >
                        {s._id}: {s.count}
                      </span>
                    ))}
                  </div>
                </Card>
              )}
            </>
          )
        )}
      </main>
    </>
  );
}
