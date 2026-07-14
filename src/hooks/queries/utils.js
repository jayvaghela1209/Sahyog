import { useCallback } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { showUndoToast } from '@/components/shared/undoToast';

/**
 * Standard mutation wrapper: invalidates entity roots, toasts success/failure.
 */
export function useApiMutation(mutationFn, { invalidate = [], successMessage, errorMessage, onSuccess } = {}) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data, variables, context) => {
      invalidate.forEach((key) =>
        queryClient.invalidateQueries({ queryKey: Array.isArray(key) ? key : [key] })
      );
      if (successMessage) {
        toast.success(typeof successMessage === 'function' ? successMessage(data, variables) : successMessage);
      }
      onSuccess?.(data, variables, context);
    },
    onError: (error) => toast.error(errorMessage ?? error?.message ?? 'Something went wrong'),
  });
}

function pruneById(old, id) {
  if (!old) return old;
  if (Array.isArray(old)) return old.filter((row) => row.id !== id);
  if (Array.isArray(old.rows)) {
    return { ...old, rows: old.rows.filter((row) => row.id !== id), total: Math.max(0, (old.total ?? 1) - 1) };
  }
  return old;
}

/**
 * Optimistic delete with a 5s undo window. The service call is DEFERRED until
 * the window closes — undo simply restores the cache and never hits the "API".
 * If the deferred commit fails (chaos mode), the row is restored with a toast.
 */
export function useUndoableRemove({ rootKey, removeFn, message = 'Deleted', invalidate = [] }) {
  const queryClient = useQueryClient();

  return useCallback(
    async (id) => {
      await queryClient.cancelQueries({ queryKey: [rootKey] });
      const snapshots = queryClient.getQueriesData({ queryKey: [rootKey] });
      queryClient.setQueriesData({ queryKey: [rootKey] }, (old) => pruneById(old, id));

      const restore = () => snapshots.forEach(([key, data]) => queryClient.setQueryData(key, data));
      let committed = false;

      const timer = setTimeout(async () => {
        committed = true;
        try {
          await removeFn(id);
          [rootKey, ...invalidate].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
        } catch {
          restore();
          toast.error('Delete failed — the item was restored.');
        }
      }, 5200);

      showUndoToast({
        message,
        duration: 5000,
        onUndo: () => {
          if (committed) return;
          clearTimeout(timer);
          restore();
        },
      });
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [queryClient, rootKey, removeFn, message]
  );
}
