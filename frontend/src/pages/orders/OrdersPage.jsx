import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import { Plus, Trash2 } from 'lucide-react';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import Alert from '../../components/ui/Alert';
import DataTable from '../../components/ui/DataTable';
import PageToolbar from '../../components/ui/PageToolbar';
import Pagination from '../../components/ui/Pagination';
import Modal from '../../components/ui/Modal';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import { useCrudList } from '../../hooks/useCrudList';
import * as ordersApi from '../../api/ordersApi';
import * as customersApi from '../../api/customersApi';
import * as productsApi from '../../api/productsApi';
import { canCreateOrder, canUpdateOrderStatus } from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const statusOptions = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

export default function OrdersPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const [orderForm, setOrderForm] = useState({
    customerId: '',
    discount: 0,
    paymentMethod: 'cash',
    notes: '',
    items: [{ product: '', quantity: 1 }],
  });

  const fetchOrders = useCallback((params) => ordersApi.getOrders(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchOrders);

  useEffect(() => {
    Promise.all([
      customersApi.getCustomers({ limit: 200, isActive: true }),
      productsApi.getProducts({ limit: 100, isActive: true }),
    ]).then(([c, p]) => {
      setCustomers(c.data.data || []);
      setProducts(p.data.data || []);
    });
  }, [modalOpen]);

  useEffect(() => {
    setParams((p) => ({ ...p, page: 1, status: statusFilter || undefined }));
  }, [statusFilter, setParams]);

  const customerOptions = [
    { value: '', label: 'Select customer' },
    ...customers.map((c) => ({ value: c._id, label: `${c.name} (${c.phone})` })),
  ];

  const productOptions = products.map((p) => ({
    value: p._id,
    label: `${p.name} — ₹${p.sellingPrice} (stock: ${p.stock})`,
  }));

  const addLine = () => {
    setOrderForm((f) => ({
      ...f,
      items: [...f.items, { product: '', quantity: 1 }],
    }));
  };

  const updateLine = (index, field, value) => {
    setOrderForm((f) => {
      const items = [...f.items];
      items[index] = { ...items[index], [field]: value };
      return { ...f, items };
    });
  };

  const removeLine = (index) => {
    setOrderForm((f) => ({
      ...f,
      items: f.items.filter((_, i) => i !== index),
    }));
  };

  const openCreate = () => {
    setOrderForm({
      customerId: '',
      discount: 0,
      paymentMethod: 'cash',
      notes: '',
      items: [{ product: '', quantity: 1 }],
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      const items = orderForm.items
        .filter((i) => i.product && i.quantity > 0)
        .map((i) => ({ product: i.product, quantity: Number(i.quantity) }));

      if (!orderForm.customerId || items.length === 0) {
        setFormError('Select a customer and at least one product');
        setSaving(false);
        return;
      }

      await ordersApi.createOrder({
        customerId: orderForm.customerId,
        items,
        discount: Number(orderForm.discount) || 0,
        paymentMethod: orderForm.paymentMethod,
        notes: orderForm.notes || undefined,
      });
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (order, status) => {
    try {
      await ordersApi.updateOrderStatus(order._id, status);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    {
      key: 'orderNumber',
      label: 'Order #',
      render: (r) => r.orderNumber || r._id?.slice(-6),
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (r) => r.customerId?.name || '—',
    },
    {
      key: 'amount',
      label: 'Net amount',
      render: (r) => `₹ ${r.netAmount?.toLocaleString()}`,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) =>
        canUpdateOrderStatus(role) ? (
          <select
            value={r.status}
            onChange={(e) => handleStatusChange(r, e.target.value)}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs capitalize"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        ) : (
          <Badge>{r.status}</Badge>
        ),
    },
    {
      key: 'date',
      label: 'Date',
      render: (r) =>
        r.orderDate ? new Date(r.orderDate).toLocaleDateString() : '—',
    },
  ];

  return (
    <>
      <Header title="Orders" subtitle="Sales orders and fulfillment" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            showSearch={false}
            onAdd={openCreate}
            addLabel="New order"
            showAdd={canCreateOrder(role)}
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm capitalize"
              >
                <option value="">All statuses</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            }
          />
          {customers.length === 0 && canCreateOrder(role) && (
            <p className="mb-4 text-sm text-amber-700">
              No customers found. Add a customer under Customers before placing orders.
            </p>
          )}
          <Alert message={error} />
          <DataTable columns={columns} data={items} loading={loading} />
          <Pagination
            page={pagination.page || 1}
            totalPages={pagination.totalPages || 1}
            onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          />
        </Card>
      </main>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Create order" size="xl">
        <form onSubmit={onSubmit} className="space-y-4">
          <Select
            label="Customer"
            options={customerOptions}
            value={orderForm.customerId}
            onChange={(e) => setOrderForm((f) => ({ ...f, customerId: e.target.value }))}
          />
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-slate-700">Order items</p>
              <Button type="button" size="sm" variant="secondary" onClick={addLine}>
                <Plus className="h-4 w-4" /> Add line
              </Button>
            </div>
            {orderForm.items.map((line, idx) => (
              <div key={idx} className="flex flex-wrap items-end gap-2 rounded-xl border border-slate-100 p-3">
                <div className="min-w-[200px] flex-1">
                  <select
                    value={line.product}
                    onChange={(e) => updateLine(idx, 'product', e.target.value)}
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                  >
                    <option value="">Product</option>
                    {productOptions.map((o) => (
                      <option key={o.value} value={o.value}>
                        {o.label}
                      </option>
                    ))}
                  </select>
                </div>
                <Input
                  label="Qty"
                  type="number"
                  min={1}
                  className="w-24"
                  value={line.quantity}
                  onChange={(e) => updateLine(idx, 'quantity', e.target.value)}
                />
                {orderForm.items.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeLine(idx)}
                    className="mb-2 rounded-lg p-2 text-red-500 hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Input
              label="Discount (₹)"
              type="number"
              min={0}
              value={orderForm.discount}
              onChange={(e) => setOrderForm((f) => ({ ...f, discount: e.target.value }))}
            />
            <Select
              label="Payment"
              options={[
                { value: 'cash', label: 'Cash' },
                { value: 'upi', label: 'UPI' },
                { value: 'card', label: 'Card' },
                { value: 'credit', label: 'Credit' },
              ]}
              value={orderForm.paymentMethod}
              onChange={(e) => setOrderForm((f) => ({ ...f, paymentMethod: e.target.value }))}
            />
          </div>
          <Input
            label="Notes"
            value={orderForm.notes}
            onChange={(e) => setOrderForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <Alert message={formError} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Placing order...' : 'Place order'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
