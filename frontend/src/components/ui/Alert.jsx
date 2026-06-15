export default function Alert({ type = 'error', message, onDismiss }) {
  if (!message) return null;

  const styles =
    type === 'success'
      ? 'border-emerald-100 bg-emerald-50 text-emerald-800'
      : 'border-red-100 bg-red-50 text-red-700';

  return (
    <div className={`mb-4 rounded-xl border px-4 py-3 text-sm ${styles}`}>
      <div className="flex justify-between gap-2">
        <span>{message}</span>
        {onDismiss && (
          <button type="button" onClick={onDismiss} className="font-medium opacity-70 hover:opacity-100">
            Dismiss
          </button>
        )}
      </div>
    </div>
  );
}
