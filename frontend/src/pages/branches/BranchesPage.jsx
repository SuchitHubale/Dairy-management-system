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
import AddressFields from '../../components/forms/AddressFields';
import { useCrudList } from '../../hooks/useCrudList';
import * as branchesApi from '../../api/branchesApi';
import * as farmsApi from '../../api/farmsApi';
import { branchRules } from '../../validations/moduleValidation';
import {
  canCreateBranch,
  canDeleteBranch,
  canEditBranch,
} from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

export default function BranchesPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [farms, setFarms] = useState([]);
  const [farmFilter, setFarmFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchBranches = useCallback((params) => branchesApi.getBranches(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchBranches);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    farmsApi
      .getFarms({ limit: 100, isActive: true })
      .then(({ data }) => setFarms(data.data || []))
      .catch(() => setFarms([]));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({
        ...p,
        page: 1,
        name: search || undefined,
        farmId: farmFilter || undefined,
      }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, farmFilter, setParams]);

  const farmOptions = [
    { value: '', label: 'Select farm' },
    ...farms.map((f) => ({ value: f._id, label: f.name })),
  ];

  const openCreate = () => {
    setEditing(null);
    reset({
      farmId: farmFilter || '',
      name: '',
      capacityAnimals: 0,
      contactPhone: '',
      'address.street': '',
      'address.city': '',
      'address.state': '',
      'address.zipCode': '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (branch) => {
    setEditing(branch);
    reset({
      farmId: branch.farmId?._id || branch.farmId || '',
      name: branch.name || '',
      capacityAnimals: branch.capacityAnimals ?? 0,
      contactPhone: branch.contactPhone || '',
      'address.street': branch.address?.street || '',
      'address.city': branch.address?.city || '',
      'address.state': branch.address?.state || '',
      'address.zipCode': branch.address?.zipCode || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        farmId: data.farmId,
        name: data.name,
        capacityAnimals: Number(data.capacityAnimals) || 0,
        contactPhone: data.contactPhone || undefined,
        address: {
          street: data['address.street'],
          city: data['address.city'],
          state: data['address.state'],
          zipCode: data['address.zipCode'],
        },
      };
      if (editing) {
        await branchesApi.updateBranch(editing._id, payload);
      } else {
        await branchesApi.createBranch(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (branch) => {
    if (!window.confirm(`Deactivate branch "${branch.name}"?`)) return;
    try {
      await branchesApi.deleteBranch(branch._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'name', label: 'Branch' },
    {
      key: 'farm',
      label: 'Farm',
      render: (r) => r.farmId?.name || '—',
    },
    {
      key: 'capacity',
      label: 'Capacity',
      render: (r) => r.capacityAnimals ?? 0,
    },
    {
      key: 'phone',
      label: 'Phone',
      render: (r) => r.contactPhone || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge variant={r.isActive ? 'active' : 'inactive'}>
          {r.isActive ? 'Active' : 'Inactive'}
        </Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {canEditBranch(role) && (
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canDeleteBranch(role) && (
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
      <Header title="Branches" subtitle="Manage branches under each farm" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search branches..."
            onAdd={openCreate}
            addLabel="Add branch"
            showAdd={canCreateBranch(role)}
            filters={
              <select
                value={farmFilter}
                onChange={(e) => setFarmFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">All farms</option>
                {farms.map((f) => (
                  <option key={f._id} value={f._id}>
                    {f.name}
                  </option>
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

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit branch' : 'Add branch'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select
            label="Farm"
            options={farmOptions}
            error={errors.farmId?.message}
            disabled={!!editing && role !== 'admin'}
            {...register('farmId', branchRules.farmId)}
          />
          <Input label="Branch name" error={errors.name?.message} {...register('name', branchRules.name)} />
          <Input
            label="Animal capacity"
            type="number"
            min={0}
            error={errors.capacityAnimals?.message}
            {...register('capacityAnimals', { valueAsNumber: true, ...branchRules.capacityAnimals })}
          />
          <Input
            label="Contact phone"
            error={errors.contactPhone?.message}
            {...register('contactPhone', branchRules.contactPhone)}
          />
          <p className="text-sm font-medium text-slate-700">Address</p>
          <AddressFields register={register} />
          <Alert message={formError} />
          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving...' : editing ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
