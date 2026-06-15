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
import * as employeesApi from '../../api/employeesApi';
import * as branchesApi from '../../api/branchesApi';
import { employeeRules } from '../../validations/moduleValidation';
import { canDeleteEmployee, canManageEmployee } from '../../utils/permissions';
import { getApiError } from '../../utils/apiError';

const statusOptions = [
  { value: 'active', label: 'Active' },
  { value: 'on_leave', label: 'On leave' },
  { value: 'suspended', label: 'Suspended' },
  { value: 'terminated', label: 'Terminated' },
];

export default function EmployeesPage() {
  const { user } = useSelector((s) => s.auth);
  const role = user?.role;
  const [search, setSearch] = useState('');
  const [branches, setBranches] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchEmployees = useCallback((params) => employeesApi.getEmployees(params), []);
  const { items, pagination, loading, error, params, setParams, reload } =
    useCrudList(fetchEmployees);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { status: 'active' },
  });

  useEffect(() => {
    branchesApi.getBranches({ limit: 100 }).then(({ data }) => setBranches(data.data || []));
  }, []);

  useEffect(() => {
    const t = setTimeout(() => {
      setParams((p) => ({ ...p, page: 1, search: search || undefined }));
    }, 300);
    return () => clearTimeout(t);
  }, [search, setParams]);

  const branchOptions = [
    { value: '', label: 'Select branch' },
    ...branches.map((b) => ({ value: b._id, label: b.name })),
  ];

  const openCreate = () => {
    setEditing(null);
    reset({
      branchId: '',
      firstName: '',
      lastName: '',
      phone: '',
      email: '',
      position: '',
      department: '',
      salary: '',
      status: 'active',
    });
    setFormError('');
    setModalOpen(true);
  };

  const openEdit = (emp) => {
    setEditing(emp);
    reset({
      branchId: emp.branchId?._id || emp.branchId || '',
      firstName: emp.firstName,
      lastName: emp.lastName,
      phone: emp.phone,
      email: emp.email || '',
      position: emp.position,
      department: emp.department || '',
      salary: emp.salary,
      status: emp.status || 'active',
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
        salary: Number(data.salary),
        email: data.email || undefined,
        department: data.department || undefined,
      };
      if (editing) {
        await employeesApi.updateEmployee(editing._id, payload);
      } else {
        await employeesApi.createEmployee(payload);
      }
      setModalOpen(false);
      reload();
    } catch (err) {
      setFormError(getApiError(err));
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (emp) => {
    if (!window.confirm(`Remove employee ${emp.firstName} ${emp.lastName}?`)) return;
    try {
      await employeesApi.deleteEmployee(emp._id);
      reload();
    } catch (err) {
      alert(getApiError(err));
    }
  };

  const columns = [
    { key: 'id', label: 'ID', render: (r) => r.employeeId || '—' },
    {
      key: 'name',
      label: 'Name',
      render: (r) => `${r.firstName} ${r.lastName}`,
    },
    { key: 'position', label: 'Position' },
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
      render: (row) =>
        canManageEmployee(role) ? (
          <div className="flex gap-2">
            <button type="button" onClick={() => openEdit(row)} className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100">
              <Pencil className="h-4 w-4" />
            </button>
            {canDeleteEmployee(role) && (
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
      <Header title="Employees" subtitle="HR records and branch staff" />
      <main className="flex-1 overflow-y-auto p-8">
        <Card padding>
          <PageToolbar
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search employees..."
            onAdd={openCreate}
            addLabel="Add employee"
            showAdd={canManageEmployee(role)}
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit employee' : 'Add employee'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="grid gap-4 sm:grid-cols-2">
          <Select label="Branch" options={branchOptions} error={errors.branchId?.message} {...register('branchId', employeeRules.branchId)} />
          <Input label="First name" error={errors.firstName?.message} {...register('firstName', employeeRules.firstName)} />
          <Input label="Last name" error={errors.lastName?.message} {...register('lastName', employeeRules.lastName)} />
          <Input label="Phone" error={errors.phone?.message} {...register('phone', employeeRules.phone)} />
          <Input label="Email" type="email" {...register('email')} />
          <Input label="Position" error={errors.position?.message} {...register('position', employeeRules.position)} />
          <Input label="Department" {...register('department')} />
          <Input label="Salary (₹)" type="number" error={errors.salary?.message} {...register('salary', { valueAsNumber: true, ...employeeRules.salary })} />
          <Select label="Status" options={statusOptions} {...register('status')} />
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
