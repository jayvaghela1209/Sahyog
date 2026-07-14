import { useCallback, useState } from 'react';

/** Small helper for dialogs/drawers: const modal = useDisclosure(); */
export function useDisclosure(initial = false) {
  const [open, setOpen] = useState(initial);

  return {
    open,
    setOpen,
    onOpen: useCallback(() => setOpen(true), []),
    onClose: useCallback(() => setOpen(false), []),
    onToggle: useCallback(() => setOpen((v) => !v), []),
  };
}
