import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProfile, setInitialized } from '../features/auth/authSlice';
import { getToken } from '../utils/storage';

export default function AuthBootstrap({ children }) {
  const dispatch = useDispatch();
  const { initialized } = useSelector((state) => state.auth);

  useEffect(() => {
    const init = async () => {
      const token = getToken();
      if (token) {
        await dispatch(fetchProfile());
      }
      dispatch(setInitialized());
    };
    init();
  }, [dispatch]);

  if (!initialized) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          <p className="mt-4 text-sm text-slate-500">Loading...</p>
        </div>
      </div>
    );
  }

  return children;
}
