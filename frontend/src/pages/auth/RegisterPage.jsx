import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { clearError, registerUser } from '../../features/auth/authSlice';
import { registerRules } from '../../validations/authValidation';
import {
  REGISTER_ROLES,
  ROLE_LABELS,
  getDefaultRouteForRole,
} from '../../utils/roles';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';

const roleOptions = REGISTER_ROLES.map((r) => ({
  value: r,
  label: ROLE_LABELS[r],
}));

export default function RegisterPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token, user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { role: REGISTER_ROLES[0] } });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (token && user?.role) {
      navigate(getDefaultRouteForRole(user.role));
    }
  }, [token, user, navigate]);

  const onSubmit = async (data) => {
    const result = await dispatch(registerUser(data));
    if (registerUser.fulfilled.match(result)) {
      navigate(getDefaultRouteForRole(result.payload.user.role));
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-slate-900">Create account</h1>
      <p className="mt-1 text-sm text-slate-500">
        Public registration for farmers and customers only. Staff accounts are
        created by an admin.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
        <Input
          label="Full name"
          placeholder="John Doe"
          error={errors.name?.message}
          {...register('name', registerRules.name)}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', registerRules.email)}
        />
        <Input
          label="Phone"
          placeholder="+91 98765 43210"
          error={errors.phone?.message}
          {...register('phone', registerRules.phone)}
        />
        <Select
          label="Account type"
          options={roleOptions}
          error={errors.role?.message}
          {...register('role', registerRules.role)}
        />
        <Input
          label="Password"
          type="password"
          placeholder="Min. 6 characters"
          error={errors.password?.message}
          {...register('password', registerRules.password)}
        />

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Creating account...' : 'Create account'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-brand-600 hover:text-brand-700">
          Sign in
        </Link>
      </p>
    </Card>
  );
}
