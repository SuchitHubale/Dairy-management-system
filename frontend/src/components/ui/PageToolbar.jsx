import { Plus, Search } from 'lucide-react';
import Button from './Button';

export default function PageToolbar({
  search,
  onSearchChange,
  searchPlaceholder = 'Search...',
  showSearch = true,
  onAdd,
  addLabel = 'Add new',
  showAdd = true,
  filters,
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-wrap items-center gap-3">
        {showSearch && onSearchChange && (
          <div className="flex min-w-[200px] flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 shadow-sm sm:max-w-xs">
            <Search className="h-4 w-4 shrink-0 text-slate-400" />
            <input
              type="search"
              value={search ?? ''}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full bg-transparent text-sm outline-none"
            />
          </div>
        )}
        {filters}
      </div>
      {showAdd && onAdd && (
        <Button onClick={onAdd} className="shrink-0">
          <Plus className="h-4 w-4" />
          {addLabel}
        </Button>
      )}
    </div>
  );
}
