import toast from 'react-hot-toast';
import { Undo2, X } from 'lucide-react';

/**
 * Branded undo toast. Returns the toast id.
 * The caller owns the deferred commit — see useUndoableRemove in hooks/queries.
 */
export function showUndoToast({ message, onUndo, duration = 5000 }) {
  return toast.custom(
    (t) => (
      <div
        role="status"
        className={`pointer-events-auto flex items-center gap-3 rounded-[14px] border border-border bg-surface py-2.5 pl-4 pr-2 shadow-lg ${
          t.visible ? 'animate-slide-up' : 'animate-fade-out'
        }`}
      >
        <span className="text-sm text-text">{message}</span>
        <button
          type="button"
          onClick={() => {
            toast.dismiss(t.id);
            onUndo?.();
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 py-1.5 text-[13px] font-semibold text-primary transition-colors hover:brightness-95"
        >
          <Undo2 className="size-3.5" aria-hidden />
          Undo
        </button>
        <button
          type="button"
          aria-label="Dismiss"
          onClick={() => toast.dismiss(t.id)}
          className="rounded-lg p-1.5 text-faint transition-colors hover:bg-surface-2 hover:text-text"
        >
          <X className="size-4" aria-hidden />
        </button>
      </div>
    ),
    { duration }
  );
}
