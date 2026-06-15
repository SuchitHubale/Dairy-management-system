import Header from '../../components/layout/Header';
import Card from '../../components/ui/Card';
import { Construction } from 'lucide-react';
import { useSelector } from 'react-redux';
import { ROLE_LABELS } from '../../utils/roles';

export default function ModulePage({ title, description }) {
  const { user } = useSelector((state) => state.auth);

  return (
    <>
      <Header
        title={title}
        subtitle={`${ROLE_LABELS[user?.role] || 'User'} workspace`}
      />
      <main className="flex-1 overflow-y-auto p-8">
        <Card className="flex flex-col items-center justify-center py-16 text-center">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
            <Construction className="h-7 w-7" />
          </div>
          <h2 className="mt-4 text-lg font-semibold text-slate-900">{title}</h2>
          <p className="mt-2 max-w-md text-sm text-slate-500">
            {description ||
              'Module UI is ready. Connect list/create forms to the backend API next.'}
          </p>
        </Card>
      </main>
    </>
  );
}
