import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useDispatch, useSelector } from 'react-redux';
import { clearError, loginUser } from '../../features/auth/authSlice';
import { loginRules } from '../../validations/authValidation';
import { LOGIN_ROLES, ROLE_LABELS, getDefaultRouteForRole } from '../../utils/roles';
import Card from '../../components/ui/Card';
import Input from '../../components/ui/Input';
import Select from '../../components/ui/Select';
import Button from '../../components/ui/Button';

const roleOptions = [
  { value: '', label: 'Select your role' },
  ...LOGIN_ROLES.map((r) => ({ value: r, label: ROLE_LABELS[r] })),
];

export default function LoginPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { loading, error, token, user } = useSelector((state) => state.auth);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { role: '' } });

  useEffect(() => {
    dispatch(clearError());
  }, [dispatch]);

  useEffect(() => {
    if (token && user?.role) {
      navigate(getDefaultRouteForRole(user.role));
    }
  }, [token, user, navigate]);

  const onSubmit = async (data) => {
    const result = await dispatch(loginUser(data));
    if (loginUser.fulfilled.match(result)) {
      navigate(getDefaultRouteForRole(result.payload.user.role));
    }
  };

  return (
    <Card>
      <h1 className="text-2xl font-bold text-slate-900">Welcome back</h1>
      <p className="mt-1 text-sm text-slate-500">
        Sign in with your email, password, and matching role
      </p>

      <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
        <p className="font-medium text-slate-700">Demo accounts (run backend seed first)</p>
        <p className="mt-1">Admin: admin@dairy.com / admin123</p>
        <p>Manager: manager@dairy.com / manager123</p>
        <p>Employee: employee@dairy.com / employee123</p>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
        <Select
          label="Login as"
          options={roleOptions}
          error={errors.role?.message}
          {...register('role', loginRules.role)}
        />
        <Input
          label="Email"
          type="email"
          placeholder="you@example.com"
          error={errors.email?.message}
          {...register('email', loginRules.email)}
        />
        <Input
          label="Password"
          type="password"
          placeholder="••••••••"
          error={errors.password?.message}
          {...register('password', loginRules.password)}
        />

        {error && (
          <div className="rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <Button type="submit" className="w-full" disabled={loading}>
          {loading ? 'Signing in...' : 'Sign in'}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-500">
        New farmer or customer?{' '}
        <Link to="/register" className="font-medium text-brand-600 hover:text-brand-700">
          Register
        </Link>
      </p>
    </Card>
  );
}
