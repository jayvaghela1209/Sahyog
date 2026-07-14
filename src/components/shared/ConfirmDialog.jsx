import { useState } from 'react';
import { AlertDialog as AlertPrimitive } from 'radix-ui';
import { TriangleAlert } from 'lucide-react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/Button';

/**
 * Blocking confirmation for destructive-without-undo actions.
 * onConfirm may return a promise — the confirm button shows a loading state.
 */
export function ConfirmDialog({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'danger',
  onConfirm,
}) {
  const [busy, setBusy] = useState(false);

  async function handleConfirm() {
    try {
      setBusy(true);
      await onConfirm?.();
      onOpenChange(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <AlertPrimitive.Root open={open} onOpenChange={busy ? undefined : onOpenChange}>
      <AlertPrimitive.Portal>
        <AlertPrimitive.Overlay
          className={cn(
            'fixed inset-0 z-50 bg-overlay backdrop-blur-[2px]',
            'data-[state=open]:animate-fade-in data-[state=closed]:animate-fade-out'
          )}
        />
        <AlertPrimitive.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-[calc(100vw-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2',
            'rounded-dialog border border-border bg-surface p-6 shadow-lg',
            'data-[state=open]:animate-dialog-in data-[state=closed]:animate-dialog-out'
          )}
        >
          <div className="flex gap-4">
            <div
              className={cn(
                'flex size-10 shrink-0 items-center justify-center rounded-xl',
                tone === 'danger' ? 'bg-danger-soft text-danger' : 'bg-warning-soft text-warning'
              )}
            >
              <TriangleAlert className="size-5" aria-hidden />
            </div>
            <div className="min-w-0">
              <AlertPrimitive.Title className="font-heading text-base font-bold text-text">
                {title}
              </AlertPrimitive.Title>
              <AlertPrimitive.Description className="mt-1.5 text-sm leading-relaxed text-muted">
                {description}
              </AlertPrimitive.Description>
            </div>
          </div>
          <div className="mt-6 flex justify-end gap-3">
            <AlertPrimitive.Cancel asChild>
              <Button variant="secondary" size="sm" disabled={busy}>
                {cancelLabel}
              </Button>
            </AlertPrimitive.Cancel>
            <Button
              variant={tone === 'danger' ? 'danger' : 'primary'}
              size="sm"
              loading={busy}
              onClick={handleConfirm}
            >
              {confirmLabel}
            </Button>
          </div>
        </AlertPrimitive.Content>
      </AlertPrimitive.Portal>
    </AlertPrimitive.Root>
  );
}
