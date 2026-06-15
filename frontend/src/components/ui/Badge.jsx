const styles = {
  active: 'bg-emerald-50 text-emerald-700',
  inactive: 'bg-slate-100 text-slate-600',
  morning: 'bg-sky-50 text-sky-700',
  evening: 'bg-indigo-50 text-indigo-700',
  default: 'bg-slate-100 text-slate-700',
};

export default function Badge({ children, variant = 'default' }) {
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${styles[variant] || styles.default}`}
    >
      {children}
    </span>
  );
}
