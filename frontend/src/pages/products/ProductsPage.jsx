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
import * as productsApi from '../../api/productsApi';
import { productRules } from '../../validations/moduleValidation';
import { canDeleteProduct, canManageProduct } from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const categories = [
  'milk', 'curd', 'butter', 'ghee', 'paneer', 'cheese', 'cream', 'buttermilk', 'ice_cream', 'other',
].map((c) => ({ value: c, label: c.replace('_', ' ') }));

const units = ['liter', 'kg', 'gram', 'piece', 'pack'].map((u) => ({
  value: u,
  label: u,
}));

export default function ProductsPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProducts = useCallback((params) => productsApi.getProducts(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchProducts);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { category: 'milk', unit: 'liter', stock: 0, minStockLevel: 10 },
  });

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({
        ...p,
        page: 1,
        search: search || undefined,
        category: categoryFilter || undefined,
      }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, categoryFilter, setParams]);

  const openCreate = () => {
    setEditing(null);
    reset({
      name: '',
      category: 'milk',
      unit: 'liter',
      basePrice: '',
      sellingPrice: '',
      stock: 0,
      minStockLevel: 10,
      description: '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    reset({
      name: p.name,
      category: p.category,
      unit: p.unit,
      basePrice: p.basePrice,
      sellingPrice: p.sellingPrice,
      stock: p.stock,
      minStockLevel: p.minStockLevel,
      description: p.description || '',
    });
    setFormError('');
    setModalOpen(true);
  };

  const onSubmit = async (data) => {
    setSaving(true);
    setFormError('');
    try {
      const payload = {
        ...data,
        basePrice: Number(data.basePrice),
        sellingPrice: Number(data.sellingPrice),
        stock: Number(data.stock) || 0,
        minStockLevel: Number(data.minStockLevel) || 0,
      };
      if (editing) {
        await productsApi.updateProduct(editing._id, payload);
      } else {
        await productsApi.createProduct(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Deactivate "${p.name}"?`)) return;
    try {
      await productsApi.deleteProduct(p._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'name', label: 'Product' },
    {
      key: 'category',
      label: 'Category',
      render: (r) => <span className="capitalize">{r.category?.replace('_', ' ')}</span>,
    },
    {
      key: 'price',
      label: 'Selling price',
      render: (r) => `₹ ${r.sellingPrice}`,
    },
    {
      key: 'stock',
      label: 'Stock',
      render: (r) => (
        <span className={r.stock < r.minStockLevel ? 'font-medium text-amber-600' : ''}>
          {r.stock} {r.unit}
        </span>
      ),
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
          {canManageProduct(role) && (
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
          )}
          {canDeleteProduct(role) && (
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
      <Header title="Products" subtitle="Product catalog and pricing" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search products..."
            onAdd={openCreate}
            addLabel="Add product"
            showAdd={canManageProduct(role)}
            filters={
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
              >
                <option value="">All categories</option>
                {categories.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit product' : 'Add product'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Input label="Name" className="sm:col-span-2" error={errors.name?.message} {...register('name', productRules.name)} />
          <Select label="Category" options={categories} error={errors.category?.message} {...register('category', productRules.category)} />
          <Select label="Unit" options={units} error={errors.unit?.message} {...register('unit', productRules.unit)} />
          <Input label="Base price (₹)" type="number" step="0.01" error={errors.basePrice?.message} {...register('basePrice', { valueAsNumber: true, ...productRules.basePrice })} />
          <Input label="Selling price (₹)" type="number" step="0.01" error={errors.sellingPrice?.message} {...register('sellingPrice', { valueAsNumber: true, ...productRules.sellingPrice })} />
          <Input label="Stock" type="number" min={0} {...register('stock', { valueAsNumber: true })} />
          <Input label="Min stock alert" type="number" min={0} {...register('minStockLevel', { valueAsNumber: true })} />
          <Input label="Description" className="sm:col-span-2" {...register('description')} />
          <div className="sm:col-span-2">
            <Alert message={formError} />
            <div className="flex justify-end gap-3">
              <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? 'Saving...' : 'Save'}</Button>
            </div>
          </div>
        </form>
      </Modal>
    </>
  );
}
