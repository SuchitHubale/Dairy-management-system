import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { AlertTriangle, PackagePlus } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import Alert from '../../components/ui/Alert';
import DataTable from '../../components/ui/DataTable';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useCrudList } from '../../hooks/useCrudList';
import * as productsApi from '../../api/productsApi';
import { canAdjustStock } from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

export default function InventoryPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [lowStock, setLowStock] = useState([]);
  const [adjustTarget, setAdjustTarget] = useState(null);
  const [quantity, setQuantity] = useState('');
  const [adjustError, setAdjustError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProducts = useCallback(
    (params) => productsApi.getProducts({ ...params, limit: 50, isActive: true }),
    []
  );
  const { items, loading, error, reload } = useCrudList(fetchProducts);

  useEffect(() => {
    productsApi
      .getLowStockProducts()
      .then(({ data }) => setLowStock(data.data || []))
      .catch(() => setLowStock([]));
  }, [items]);

  const handleAdjust = async (e) => {
    e.preventDefault();
    if (!adjustTarget) return;
    setSaving(true);
    setAdjustError('');
    try {
      await productsApi.updateProductStock(adjustTarget._id, Number(quantity));
      setAdjustTarget(null);
      setQuantity('');
      reload();
      const { data } = await productsApi.getLowStockProducts();
      setLowStock(data.data || []);
    } catch (err) {
      setAdjustError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const columns = [
    { key: 'name', label: 'Product' },
    {
      key: 'stock',
      label: 'Current stock',
      render: (r) => `${r.stock} ${r.unit}`,
    },
    {
      key: 'min',
      label: 'Min level',
      render: (r) => r.minStockLevel,
    },
    {
      key: 'level',
      label: 'Status',
      render: (r) => {
        const low = r.stock < r.minStockLevel;
        return (
          <Badge variant={low ? 'inactive' : 'active'}>
            {low ? 'Low stock' : 'OK'}
          </Badge>
        );
      },
    },
    {
      key: 'actions',
      label: 'Adjust',
      render: (row) =>
        canAdjustStock(role) ? (
          <Button size="sm" variant="secondary" onClick={() => setAdjustTarget(row)}>
            <PackagePlus className="h-4 w-4" />
            Adjust
          </Button>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <>
      <Header title="Inventory" subtitle="Stock levels and adjustments" />
      <main className="flex-1 overflow-y-auto p-8 space-y-6">
        {lowStock.length > 0 && (
          <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-5 py-4">
            <AlertTriangle className="h-5 w-5 shrink-0 text-amber-600 mt-0.5" />
            <div>
              <p className="font-medium text-amber-900">Low stock alert</p>
              <p className="mt-1 text-sm text-amber-800">
                {lowStock.map((p) => p.name).join(', ')} need restocking.
              </p>
            </div>
          </div>
        )}
        <Card padding>
          <Alert message={error} />
          <DataTable columns={columns} data={items} loading={loading} emptyMessage="No products in inventory" />
        </Card>
      </main>

      <Modal
        open={!!adjustTarget}
        onClose={() => setAdjustTarget(null)}
        title={`Adjust stock — ${adjustTarget?.name}`}
      >
        <p className="mb-4 text-sm text-slate-500">
          Current: {adjustTarget?.stock} {adjustTarget?.unit}. Use negative values to reduce stock.
        </p>
        <form onSubmit={handleAdjust} className="space-y-4">
          <Input
            label="Quantity change (+/-)"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            placeholder="e.g. 50 or -10"
            required
          />
          <Alert message={adjustError} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setAdjustTarget(null)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Updating...' : 'Update stock'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
