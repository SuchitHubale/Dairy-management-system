import { useCallback, useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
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
import * as deliveriesApi from '../../api/deliveriesApi';
import * as ordersApi from '../../api/ordersApi';
import * as employeesApi from '../../api/employeesApi';
import {
  canManageDelivery,
  canUpdateDeliveryStatus,
  canDeleteDelivery,
} from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const statusOptions = ['scheduled', 'in_transit', 'delivered', 'failed', 'returned'];

export default function DeliveriesPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [statusFilter, setStatusFilter] = useState('');
  const [pendingCount, setPendingCount] = useState(0);
  const [orders, setOrders] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    orderId: '',
    customerId: '',
    driverId: '',
    scheduledDate: new Date().toISOString().slice(0, 16),
    notes: '',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchDeliveries = useCallback((params) => deliveriesApi.getDeliveries(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchDeliveries);

  useEffect(() => {
    setParams((p) => ({ ...p, page: 1, status: statusFilter || undefined }));
  }, [statusFilter, setParams]);

  useEffect(() => {
    Promise.all([
      ordersApi.getOrders({ limit: 50, status: 'confirmed' }),
      ordersApi.getOrders({ limit: 50, status: 'processing' }),
      ordersApi.getOrders({ limit: 50, status: 'shipped' }),
      employeesApi.getEmployees({ limit: 100, status: 'active' }),
      deliveriesApi.getPendingDeliveries(),
    ]).then(([c1, c2, c3, emp, pending]) => {
      const allOrders = [
        ...(c1.data.data || []),
        ...(c2.data.data || []),
        ...(c3.data.data || []),
      ];
      const unique = allOrders.filter(
        (o, i, arr) => arr.findIndex((x) => x._id === o._id) === i
      );
      setOrders(unique);
      setDrivers(emp.data.data || []);
      setPendingCount(pending.data.count ?? pending.data.data?.length ?? 0);
    });
  }, [modalOpen]);

  const orderOptions = [
    { value: '', label: 'Select order' },
    ...orders.map((o) => ({
      value: o._id,
      label: `${o.orderNumber || o._id.slice(-6)} — ${o.customerId?.name} (₹${o.netAmount})`,
    })),
  ];

  const driverOptions = [
    { value: '', label: 'No driver assigned' },
    ...drivers.map((d) => ({
      value: d._id,
      label: `${d.firstName} ${d.lastName}`,
    })),
  ];

  const onOrderPick = (orderId) => {
    const order = orders.find((o) => o._id === orderId);
    setForm((f) => ({
      ...f,
      orderId,
      customerId: order?.customerId?._id || order?.customerId || '',
    }));
  };

  const openCreate = () => {
    setForm({
      orderId: '',
      customerId: '',
      driverId: '',
      scheduledDate: new Date().toISOString().slice(0, 16),
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setFormError('');
    try {
      if (!form.orderId || !form.customerId) {
        setFormError('Select an order');
        setSaving(false);
        return;
      }
      await deliveriesApi.createDelivery({
        orderId: form.orderId,
        customerId: form.customerId,
        driverId: form.driverId || undefined,
        scheduledDate: new Date(form.scheduledDate).toISOString(),
        notes: form.notes || undefined,
      });
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (delivery, status) => {
    try {
      await deliveriesApi.updateDeliveryStatus(delivery._id, { status });
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const handleDelete = async (d) => {
    if (!window.confirm('Delete this delivery?')) return;
    try {
      await deliveriesApi.deleteDelivery(d._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    {
      key: 'order',
      label: 'Order',
      render: (r) => r.orderId?.orderNumber || r.orderId?._id?.slice(-6) || '—',
    },
    {
      key: 'customer',
      label: 'Customer',
      render: (r) => r.customerId?.name || '—',
    },
    {
      key: 'driver',
      label: 'Driver',
      render: (r) =>
        r.driverId
          ? `${r.driverId.firstName || ''} ${r.driverId.lastName || ''}`.trim()
          : '—',
    },
    {
      key: 'scheduled',
      label: 'Scheduled',
      render: (r) =>
        r.scheduledDate ? new Date(r.scheduledDate).toLocaleString() : '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) =>
        canUpdateDeliveryStatus(role) ? (
          <select
            value={r.status}
            onChange={(e) => handleStatusChange(r, e.target.value)}
            className="rounded-lg border border-slate-200 px-2 py-1 text-xs capitalize"
          >
            {statusOptions.map((s) => (
              <option key={s} value={s}>{s.replace('_', ' ')}</option>
            ))}
          </select>
        ) : (
          <Badge>{r.status}</Badge>
        ),
    },
    {
      key: 'actions',
      label: '',
      render: (row) =>
        canDeleteDelivery(role) ? (
          <Button size="sm" variant="ghost" onClick={() => handleDelete(row)}>
            Delete
          </Button>
        ) : null,
    },
  ];

  return (
    <>
      <Header title="Deliveries" subtitle="Schedule and track order deliveries" />
      <main className="flex-1 overflow-y-auto p-8">
        {pendingCount > 0 && (
          <div className="mb-6 rounded-2xl border border-sky-200 bg-sky-50 px-5 py-3 text-sm text-sky-800">
            {pendingCount} delivery(s) scheduled or in transit
          </div>
        )}
        <Card padding>
          <PageToolbar
            showSearch={false}
            onAdd={openCreate}
            addLabel="Schedule delivery"
            showAdd={canManageDelivery(role)}
            filters={
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm capitalize"
              >
                <option value="">All statuses</option>
                {statusOptions.map((s) => (
                  <option key={s} value={s}>{s.replace('_', ' ')}</option>
                ))}
              </select>
            }
          />
          <Alert message={error} />
          <DataTable columns={columns} data={items} loading={loading} />
          <Pagination
            page={pagination.page || 1}
            totalPages={pagination.totalPages || 1}
            onPageChange={(page) => setParams((p) => ({ ...p, page }))}
          />
        </Card>
      </main>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Schedule delivery" size="lg">
        <form onSubmit={onSubmit} className="space-y-4">
          <Select
            label="Order"
            options={orderOptions}
            value={form.orderId}
            onChange={(e) => onOrderPick(e.target.value)}
          />
          <Select
            label="Driver (optional)"
            options={driverOptions}
            value={form.driverId}
            onChange={(e) => setForm((f) => ({ ...f, driverId: e.target.value }))}
          />
          <Input
            label="Scheduled date & time"
            type="datetime-local"
            value={form.scheduledDate}
            onChange={(e) => setForm((f) => ({ ...f, scheduledDate: e.target.value }))}
          />
          <Input
            label="Notes"
            value={form.notes}
            onChange={(e) => setForm((f) => ({ ...f, notes: e.target.value }))}
          />
          <Alert message={formError} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Schedule'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
