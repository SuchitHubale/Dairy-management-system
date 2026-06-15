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
import Button from '../../components/ui/Button';
import Badge from '../../components/ui/Badge';
import AddressFields from '../../components/forms/AddressFields';
import { useCrudList } from '../../hooks/useCrudList';
import * as farmsApi from '../../api/farmsApi';
import { farmRules } from '../../validations/moduleValidation';
import { canCreateFarm, canDeleteFarm, canEditFarm } from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const emptyFarm = {
  name: '',
  description: '',
  establishedDate: '',
  'address.street': '',
  'address.city': '',
  'address.state': '',
  'address.zipCode': '',
  'address.country': '',
};

function farmToForm(farm) {
  if (!farm) return emptyFarm;
  return {
    name: farm.name || '',
    description: farm.description || '',
    establishedDate: farm.establishedDate
      ? new Date(farm.establishedDate).toISOString().slice(0, 10)
      : '',
    'address.street': farm.address?.street || '',
    'address.city': farm.address?.city || '',
    'address.state': farm.address?.state || '',
    'address.zipCode': farm.address?.zipCode || '',
    'address.country': farm.address?.country || '',
  };
}

function formToPayload(data) {
  return {
    name: data.name,
    description: data.description || undefined,
    establishedDate: data.establishedDate || undefined,
    address: {
      street: data['address.street'],
      city: data['address.city'],
      state: data['address.state'],
      zipCode: data['address.zipCode'],
      country: data['address.country'],
    },
  };
}

export default function FarmsPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchFarms = useCallback((params) => farmsApi.getFarms(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchFarms);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm();

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({ ...p, page: 1, name: search || undefined }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, setParams]);

  const openCreate = () => {
    setEditing(null);
    reset(emptyFarm);
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (farm) => {
    setEditing(farm);
    reset(farmToForm(farm));
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const payload = formToPayload(data);
      if (editing) {
        await farmsApi.updateFarm(editing._id, payload);
      } else {
        await farmsApi.createFarm(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (farm) => {
    if (!window.confirm(`Deactivate farm "${farm.name}"?`)) return;
    try {
      await farmsApi.deleteFarm(farm._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'name', label: 'Farm name' },
    {
      key: 'city',
      label: 'City',
      render: (r) => r.address?.city || '—',
    },
    {
      key: 'owner',
      label: 'Owner',
      render: (r) => r.owner?.name || '—',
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
          {canEditFarm(role) && (
            <button
              type="button"
              onClick={() => openEdit(row)}
              className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100"
              title="Edit"
            >
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canDeleteFarm(role) && (
            <button
              type="button"
              onClick={() => handleDelete(row)}
              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
              title="Deactivate"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <>
      <Header title="Farms" subtitle="Create and manage dairy farms" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search farms..."
            onAdd={openCreate}
            addLabel="Add farm"
            showAdd={canCreateFarm(role)}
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
        title={editing ? 'Edit farm' : 'Add farm'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Farm name"
            error={errors.name?.message}
            {...register('name', farmRules.name)}
          />
          <Input
            label="Description"
            {...register('description', farmRules.description)}
          />
          <Input
            label="Established date"
            type="date"
            {...register('establishedDate')}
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
