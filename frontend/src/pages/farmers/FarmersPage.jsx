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
import * as farmersApi from '../../api/farmersApi';
import * as branchesApi from '../../api/branchesApi';
import { farmerRules } from '../../validations/moduleValidation';
import { canDeleteFarmer, canManageFarmer } from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

export default function FarmersPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [branches, setBranches] = useState([]);
  const [branchFilter, setBranchFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchFarmers = useCallback((params) => farmersApi.getFarmers(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchFarmers);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    branchesApi
      .getBranches({ limit: 100, isActive: true })
      .then(({ data }) => setBranches(data.data || []))
      .catch(() => setBranches([]));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({
        ...p,
        page: 1,
        search: search || undefined,
        branchId: branchFilter || undefined,
      }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, branchFilter, setParams]);

  const branchOptions = [
    { value: '', label: 'Select branch' },
    ...branches.map((b) => ({ value: b._id, label: b.name })),
  ];

  const openCreate = () => {
    setEditing(null);
    reset({ branchId: branchFilter || '', name: '', phone: '', email: '' });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (farmer) => {
    setEditing(farmer);
    reset({
      branchId: farmer.branchId?._id || farmer.branchId || '',
      name: farmer.name || '',
      phone: farmer.phone || '',
      email: farmer.email || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        branchId: data.branchId,
        name: data.name,
        phone: data.phone,
        email: data.email || undefined,
      };
      if (editing) {
        await farmersApi.updateFarmer(editing._id, payload);
      } else {
        await farmersApi.createFarmer(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (farmer) => {
    if (!window.confirm(`Deactivate farmer "${farmer.name}"?`)) return;
    try {
      await farmersApi.deleteFarmer(farmer._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'farmerId', label: 'ID', render: (r) => r.farmerId || '—' },
    { key: 'name', label: 'Name' },
    { key: 'phone', label: 'Phone' },
    {
      key: 'branch',
      label: 'Branch',
      render: (r) => r.branchId?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'active' ? 'active' : 'inactive'}>{r.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {canManageFarmer(role) && (
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canDeleteFarmer(role) && (
            <button type="button" onClick={() => handleDelete(row)} className="rounded-lg p-1.5 text-red-500 hover:bg-red-50">
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <Header title="Farmers" subtitle="Milk supplier registry by branch" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search farmers..."
            onAdd={openCreate}
            addLabel="Add farmer"
            showAdd={canManageFarmer(role)}
            filters={
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">All branches</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>{b.name}</option>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit farmer' : 'Add farmer'}>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select label="Branch" options={branchOptions} error={errors.branchId?.message} {...register('branchId', farmerRules.branchId)} />
          <Input label="Name" error={errors.name?.message} {...register('name', farmerRules.name)} />
          <Input label="Phone" error={errors.phone?.message} {...register('phone', farmerRules.phone)} />
          <Input label="Email" type="email" error={errors.email?.message} {...register('email', farmerRules.email)} />
          <Alert message={formError} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
