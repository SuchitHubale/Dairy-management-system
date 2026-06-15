import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Button from '../../components/ui/Button';
import { registerRules } from '../../validations/authValidation';
import { ROLE_LABELS } from '../../utils/roles';
import * as authApi from '../../api/authApi';
import { fetchProfile } from '../../features/auth/authSlice';
import { useState } from 'react';

export default function SettingsPage() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: user?.name || '',
      phone: user?.phone || '',
    },
  });

  const onSubmit = async (data) => {
    setMessage('');
    setError('');
    try {
      await authApi.updateProfile(data);
      await dispatch(fetchProfile());
      setMessage('Profile updated successfully');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    }
  };

  return (
    <>
      <Header title="Settings" subtitle="Manage your account" />
      <main className="flex-1 overflow-y-auto p-8">
        <div className="mx-auto max-w-lg space-y-6">
          <Card>
            <h2 className="font-semibold text-slate-900">Account</h2>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between border-b border-slate-100 pb-3">
                <dt className="text-slate-500">Email</dt>
                <dd className="font-medium text-slate-900">{user?.email}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-500">Role</dt>
                <dd className="font-medium text-slate-900">
                  {ROLE_LABELS[user?.role] || user?.role}
                </dd>
              </div>
            </dl>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900">Edit profile</h2>
            <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
              <Input
                label="Full name"
                error={errors.name?.message}
                {...register('name', registerRules.name)}
              />
              <Input
                label="Phone"
                placeholder="+91 98765 43210"
                error={errors.phone?.message}
                {...register('phone', registerRules.phone)}
              />
              {message && (
                <p className="text-sm text-emerald-600">{message}</p>
              )}
              {error && <p className="text-sm text-red-600">{error}</p>}
              <Button type="submit">Save changes</Button>
            </form>
          </Card>

          <Card>
            <h2 className="font-semibold text-slate-900">Security</h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-600">
              <li>JWT authentication (active session)</li>
              <li>Password hashing on server (bcrypt)</li>
              <li>Role-based route protection enabled</li>
            </ul>
          </Card>
        </div>
      </main>
    </>
  );
}
