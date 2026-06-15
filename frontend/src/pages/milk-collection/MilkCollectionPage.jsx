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
import * as milkApi from '../../api/milkCollectionsApi';
import * as farmersApi from '../../api/farmersApi';
import * as branchesApi from '../../api/branchesApi';
import { milkCollectionRules } from '../../validations/moduleValidation';
import {
  canCreateMilkCollection,
  canDeleteMilkCollection,
  canEditMilkCollection,
} from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const sessionOptions = [
  { value: 'morning', label: 'Morning' },
  { value: 'evening', label: 'Evening' },
];

export default function MilkCollectionPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [farmers, setFarmers] = useState([]);
  const [branches, setBranches] = useState([]);
  const [summary, setSummary] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchCollections = useCallback((params) => milkApi.getMilkCollections(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchCollections);

  const { register, handleSubmit, reset, watch, formState: { errors } } = useForm({
    defaultValues: { session: 'morning', fatPercentage: 4, snfPercentage: 8.5, ratePerLiter: 45 },
  });

  const qty = watch('quantityLiters');
  const rate = watch('ratePerLiter');
  const estimatedTotal = qty && rate ? (Number(qty) * Number(rate)).toFixed(2) : '0.00';

  useEffect(() => {
    Promise.all([
      farmersApi.getFarmers({ limit: 200 }),
      branchesApi.getBranches({ limit: 100, isActive: true }),
      milkApi.getDailySummary(),
    ])
      .then(([fRes, bRes, sRes]) => {
        setFarmers(fRes.data.data || []);
        setBranches(bRes.data.data || []);
        setSummary(sRes.data.data);
      })
      .catch(() => {});
  }, [modalOpen]);

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({ ...p, page: 1 }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, setParams]);

  const farmerOptions = [
    { value: '', label: 'Select farmer' },
    ...farmers.map((f) => ({ value: f._id, label: `${f.name} (${f.farmerId || '—'})` })),
  ];

  const branchOptions = [
    { value: '', label: 'Select branch' },
    ...branches.map((b) => ({ value: b._id, label: b.name })),
  ];

  const openCreate = () => {
    setEditing(null);
    reset({
      farmerId: '',
      branchId: '',
      session: 'morning',
      collectionDate: new Date().toISOString().slice(0, 10),
      quantityLiters: '',
      fatPercentage: 4,
      snfPercentage: 8.5,
      ratePerLiter: 45,
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (row) => {
    setEditing(row);
    reset({
      farmerId: row.farmerId?._id || row.farmerId || '',
      branchId: row.branchId?._id || row.branchId || '',
      session: row.session || 'morning',
      collectionDate: row.collectionDate
        ? new Date(row.collectionDate).toISOString().slice(0, 10)
        : '',
      quantityLiters: row.quantityLiters ?? '',
      fatPercentage: row.fatPercentage ?? '',
      snfPercentage: row.snfPercentage ?? '',
      ratePerLiter: row.ratePerLiter ?? '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        farmerId: data.farmerId,
        branchId: data.branchId,
        session: data.session,
        collectionDate: data.collectionDate,
        quantityLiters: Number(data.quantityLiters),
        fatPercentage: Number(data.fatPercentage),
        snfPercentage: Number(data.snfPercentage),
        ratePerLiter: Number(data.ratePerLiter),
      };
      if (editing) {
        await milkApi.updateMilkCollection(editing._id, payload);
      } else {
        await milkApi.createMilkCollection(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (row) => {
    if (!window.confirm('Delete this collection record?')) return;
    try {
      await milkApi.deleteMilkCollection(row._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    {
      key: 'date',
      label: 'Date',
      render: (r) =>
        r.collectionDate
          ? new Date(r.collectionDate).toLocaleDateString()
          : '—',
    },
    {
      key: 'farmer',
      label: 'Farmer',
      render: (r) => r.farmerId?.name || '—',
    },
    {
      key: 'session',
      label: 'Session',
      render: (r) => <Badge variant={r.session}>{r.session}</Badge>,
    },
    {
      key: 'qty',
      label: 'Liters',
      render: (r) => `${r.quantityLiters} L`,
    },
    {
      key: 'fat',
      label: 'FAT %',
      render: (r) => r.fatPercentage,
    },
    {
      key: 'amount',
      label: 'Amount',
      render: (r) => `₹ ${(r.totalAmount ?? 0).toLocaleString()}`,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {canEditMilkCollection(role) && (
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canDeleteMilkCollection(role) && (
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
      <Header title="Milk Collection" subtitle="Record daily milk with quality metrics" />
      <main className="flex-1 overflow-y-auto p-8">
        {summary && (
          <div className="mb-6 grid gap-4 sm:grid-cols-3">
            <Card className="!p-4">
              <p className="text-sm text-slate-500">Today&apos;s total (L)</p>
              <p className="text-2xl font-bold text-slate-900">
                {summary.totalLiters ?? summary.totalQuantity ?? '—'}
              </p>
            </Card>
            <Card className="!p-4">
              <p className="text-sm text-slate-500">Collections</p>
              <p className="text-2xl font-bold text-slate-900">{summary.count ?? '—'}</p>
            </Card>
            <Card className="!p-4">
              <p className="text-sm text-slate-500">Avg FAT %</p>
              <p className="text-2xl font-bold text-slate-900">
                {summary.avgFat != null ? Number(summary.avgFat).toFixed(1) : '—'}
              </p>
            </Card>
          </div>
        )}
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Filter (reload list)..."
            onAdd={openCreate}
            addLabel="Record collection"
            showAdd={canCreateMilkCollection(role)}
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
        title={editing ? 'Edit collection' : 'Record milk collection'}
        size="lg"
      >
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Select label="Farmer" options={farmerOptions} error={errors.farmerId?.message} {...register('farmerId', milkCollectionRules.farmerId)} />
          <Select label="Branch" options={branchOptions} error={errors.branchId?.message} {...register('branchId', milkCollectionRules.branchId)} />
          <Select label="Session" options={sessionOptions} error={errors.session?.message} {...register('session', milkCollectionRules.session)} />
          <Input label="Collection date" type="date" {...register('collectionDate')} />
          <Input
            label="Quantity (liters)"
            type="number"
            step="0.1"
            min="0.1"
            error={errors.quantityLiters?.message}
            {...register('quantityLiters', { valueAsNumber: true, ...milkCollectionRules.quantityLiters })}
          />
          <Input
            label="FAT % (0–10)"
            type="number"
            step="0.1"
            error={errors.fatPercentage?.message}
            {...register('fatPercentage', { valueAsNumber: true, ...milkCollectionRules.fatPercentage })}
          />
          <Input
            label="SNF %"
            type="number"
            step="0.1"
            error={errors.snfPercentage?.message}
            {...register('snfPercentage', { valueAsNumber: true, ...milkCollectionRules.snfPercentage })}
          />
          <Input
            label="Rate per liter (₹)"
            type="number"
            step="0.01"
            error={errors.ratePerLiter?.message}
            {...register('ratePerLiter', { valueAsNumber: true, ...milkCollectionRules.ratePerLiter })}
          />
          <div className="sm:col-span-2 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
            Estimated total: <strong className="text-slate-900">₹ {estimatedTotal}</strong>
          </div>
          <div className="sm:col-span-2">
            <Alert message={formError} />
            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : editing ? 'Update' : 'Save'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
