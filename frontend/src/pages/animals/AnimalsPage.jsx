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
import * as animalsApi from '../../api/animalsApi';
import * as branchesApi from '../../api/branchesApi';
import { animalRules } from '../../validations/moduleValidation';
import {
  canCreateAnimal,
  canDeleteAnimal,
  canEditAnimal,
} from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const speciesOptions = [
  { value: 'cow', label: 'Cow' },
  { value: 'buffalo', label: 'Buffalo' },
  { value: 'goat', label: 'Goat' },
];

const genderOptions = [
  { value: 'female', label: 'Female' },
  { value: 'male', label: 'Male' },
];

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'sick', label: 'Sick' },
  { value: 'dry', label: 'Dry' },
  { value: 'sold', label: 'Sold' },
  { value: 'deceased', label: 'Deceased' },
];

const lactationOptions = [
  { value: 'lactating', label: 'Lactating' },
  { value: 'dry', label: 'Dry' },
  { value: 'pregnant', label: 'Pregnant' },
  { value: 'not_applicable', label: 'N/A' },
];

export default function AnimalsPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [branches, setBranches] = useState([]);
  const [branchFilter, setBranchFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchAnimals = useCallback((params) => animalsApi.getAnimals(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchAnimals);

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
        tagNumber: search || undefined,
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
    reset({
      branchId: branchFilter || '',
      tagNumber: '',
      breed: '',
      species: 'cow',
      gender: 'female',
      status: 'active',
      lactationStatus: 'not_applicable',
      weight: '',
      dateOfBirth: '',
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (animal) => {
    setEditing(animal);
    reset({
      branchId: animal.branchId?._id || animal.branchId || '',
      tagNumber: animal.tagNumber || '',
      breed: animal.breed || '',
      species: animal.species || 'cow',
      gender: animal.gender || 'female',
      status: animal.status || 'active',
      lactationStatus: animal.lactationStatus || 'not_applicable',
      weight: animal.weight ?? '',
      dateOfBirth: animal.dateOfBirth
        ? new Date(animal.dateOfBirth).toISOString().slice(0, 10)
        : '',
      notes: animal.notes || '',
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
        tagNumber: data.tagNumber,
        breed: data.breed,
        species: data.species,
        gender: data.gender,
        status: data.status,
        lactationStatus: data.lactationStatus,
        weight: data.weight ? Number(data.weight) : undefined,
        dateOfBirth: data.dateOfBirth || undefined,
        notes: data.notes || undefined,
      };
      if (editing) {
        await animalsApi.updateAnimal(editing._id, payload);
      } else {
        await animalsApi.createAnimal(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (animal) => {
    if (!window.confirm(`Permanently delete animal "${animal.tagNumber}"?`)) return;
    try {
      await animalsApi.deleteAnimal(animal._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'tagNumber', label: 'Tag #' },
    { key: 'breed', label: 'Breed' },
    {
      key: 'species',
      label: 'Species',
      render: (r) => <span className="capitalize">{r.species}</span>,
    },
    {
      key: 'branch',
      label: 'Branch',
      render: (r) => r.branchId?.name || '—',
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => <Badge variant={r.status === 'active' ? 'active' : 'inactive'}>{r.status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {canEditAnimal(role) && (
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canDeleteAnimal(role) && (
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
      <Header title="Animals" subtitle="Cattle registry and health tracking" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search tag number..."
            onAdd={openCreate}
            addLabel="Add animal"
            showAdd={canCreateAnimal(role)}
            filters={
              <select
                value={branchFilter}
                onChange={(e) => setBranchFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">All branches</option>
                {branches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.name}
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
        title={editing ? 'Edit animal' : 'Add animal'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Select label="Branch" options={branchOptions} error={errors.branchId?.message} {...register('branchId', animalRules.branchId)} />
          <Input label="Tag number" error={errors.tagNumber?.message} {...register('tagNumber', animalRules.tagNumber)} />
          <Input label="Breed" error={errors.breed?.message} {...register('breed', animalRules.breed)} />
          <Select label="Species" options={speciesOptions} {...register('species')} />
          <Select label="Gender" options={genderOptions} error={errors.gender?.message} {...register('gender', animalRules.gender)} />
          <Select label="Status" options={statusOptions} {...register('status')} />
          <Select label="Lactation" options={lactationOptions} {...register('lactationStatus')} />
          <Input label="Weight (kg)" type="number" min={0} {...register('weight', { valueAsNumber: true })} />
          <Input label="Date of birth" type="date" {...register('dateOfBirth')} />
          <Input label="Notes" className="sm:col-span-2" {...register('notes')} />
          <div className="sm:col-span-2">
            <Alert message={formError} />
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Create'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
