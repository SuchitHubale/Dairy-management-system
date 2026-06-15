import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { Pencil, Trash2 } from 'lucide-react';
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
import * as customersApi from '../../api/customersApi';
import { customerRules } from '../../validations/moduleValidation';
import { ROLES } from '../../utils/roles';
import { getApiError } from '../../utils/apiError';

const typeOptions = [
  { value: 'individual', label: 'Individual' },
  { value: 'business', label: 'Business' },
  { value: 'wholesale', label: 'Wholesale' },
];

export default function CustomersPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCustomers = useCallback((params) => customersApi.getCustomers(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchCustomers);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { customerType: 'individual' },
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({ ...p, page: 1, search: search || undefined }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, setParams]);

  const openCreate = () => {
    setEditing(null);
    reset({ name: '', phone: '', email: '', customerType: 'individual' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    reset({
      name: c.name,
      phone: c.phone,
      email: c.email || '',
      customerType: c.customerType || 'individual',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const payload = { ...data, email: data.email || undefined };
      if (editing) {
        await customersApi.updateCustomer(editing._id, payload);
      } else {
        await customersApi.createCustomer(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (c) => {
    if (!window.confirm(`Remove customer "${c.name}"?`)) return;
    try {
      await customersApi.deleteCustomer(c._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const canManage = [ROLES.ADMIN, ROLES.BRANCH_MANAGER].includes(role);

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    { key: 'email', label: 'Email', render: (r) => r.email || '—' },
    {
      key: 'type',
      label: 'Type',
      render: (r) => <span className="capitalize">{r.customerType}</span>,
    },
    {
      key: 'orders',
      label: 'Orders',
      render: (r) => r.totalOrders ?? 0,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) =>
        canManage ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
            {role === ROLES.ADMIN && (
              <button type="button" onClick={() => handleDelete(row)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        ) : (
          '—'
        ),
    },
  ];

  return (
    <>
      <Header title="Customers" subtitle="Buyers for orders and deliveries" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search customers..."
            onAdd={openCreate}
            addLabel="Add customer"
            showAdd={canManage}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit customer' : 'Add customer'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input label="Name" error={errors.name?.message} {...register('name', customerRules.name)} />
          <Input label="Phone" error={errors.phone?.message} {...register('phone', customerRules.phone)} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email', customerRules.email)} />
          <Select label="Type" options={typeOptions} {...register('customerType')} />
          <Alert message={formError} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
