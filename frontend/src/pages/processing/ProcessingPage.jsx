import { useCallback, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { CheckCircle, Trash2 } from 'lucide-react';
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
import * as processingApi from '../../api/processingApi';
import * as branchesApi from '../../api/branchesApi';
import * as productsApi from '../../api/productsApi';
import { canManageProcessing } from '../../utils/permissions';
import { ROLES } from '../../utils/roles';
import { getApiError } from '../../utils/apiError';

export default function ProcessingPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [branches, setBranches] = useState([]);
  const [products, setProducts] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchBatches = useCallback((params) => processingApi.getBatches(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchBatches);

  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    Promise.all([
      branchesApi.getBranches({ limit: 100 }),
      productsApi.getProducts({ limit: 100, isActive: true }),
    ]).then(([b, p]) => {
      setBranches(b.data.data || []);
      setProducts(p.data.data || []);
    });
  }, []);

  const branchOptions = [
    { value: '', label: 'Select branch' },
    ...branches.map((b) => ({ value: b._id, label: b.name })),
  ];

  const productOptions = [
    { value: '', label: 'Output product' },
    ...products.map((p) => ({ value: p._id, label: `${p.name} (${p.unit})` })),
  ];

  const openCreate = () => {
    reset({
      branchId: '',
      milkInputLiters: '',
      outputProduct: '',
      outputQty: '',
      notes: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const product = products.find((p) => p._id === data.outputProduct);
      const payload = {
        branchId: data.branchId,
        milkInputLiters: Number(data.milkInputLiters),
        notes: data.notes || undefined,
        productOutputs: data.outputProduct
          ? [
              {
                product: data.outputProduct,
                quantity: Number(data.outputQty) || 0,
                unit: product?.unit || 'kg',
              },
            ]
          : [],
      };
      await processingApi.createBatch(payload);
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (batch) => {
    if (!window.confirm(`Complete batch ${batch.batchNumber} and credit stock?`)) return;
    try {
      await processingApi.completeBatch(batch._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const handleDelete = async (batch) => {
    if (!window.confirm(`Delete batch ${batch.batchNumber}?`)) return;
    try {
      await processingApi.deleteBatch(batch._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'batchNumber', label: 'Batch #' },
    {
      key: 'branch',
      label: 'Branch',
      render: (r) => r.branchId?.name || '—',
    },
    {
      key: 'milk',
      label: 'Milk in (L)',
      render: (r) => r.milkInputLiters,
    },
    {
      key: 'status',
      label: 'Status',
      render: (r) => (
        <Badge variant={r.status === 'completed' ? 'active' : 'morning'}>{r.status}</Badge>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex gap-2">
          {canManageProcessing(role) && row.status === 'in_progress' && (
            <button
              type="button"
              onClick={() => handleComplete(row)}
              className="rounded-lg p-1.5 text-emerald-600 hover:bg-emerald-50"
              title="Complete"
            >
              <CheckCircle className="h-4 w-4" />
            </button>
          )}
          {role === ROLES.ADMIN && row.status !== 'completed' && (
            <button
              type="button"
              onClick={() => handleDelete(row)}
              className="rounded-lg p-1.5 text-red-500 hover:bg-red-50"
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
      <Header title="Processing" subtitle="Milk processing batches and output" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            showSearch={false}
            onAdd={openCreate}
            addLabel="Start batch"
            showAdd={canManageProcessing(role)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="New processing batch" size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <Select label="Branch" options={branchOptions} {...register('branchId', { required: true })} />
          <Input label="Milk input (liters)" type="number" step="0.1" min="0" {...register('milkInputLiters', { required: true, valueAsNumber: true })} />
          <Select label="Primary output product" options={productOptions} {...register('outputProduct')} />
          <Input label="Output quantity" type="number" min="0" {...register('outputQty', { valueAsNumber: true })} />
          <Input label="Notes" {...register('notes')} />
          <Alert message={formError} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Creating...' : 'Start batch'}</Button>
          </div>
        </form>
      </Modal>
    </>
  );
}
