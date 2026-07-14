import { useEffect } from 'react';

/**
 * Bind a global hotkey: useHotkey('mod+k', open). `mod` = ⌘ on macOS, Ctrl elsewhere.
 * Ignores keystrokes inside inputs unless `allowInInput` is set.
 */
export function useHotkey(combo, handler, { allowInInput = false } = {}) {
  useEffect(() => {
    const parts = combo.toLowerCase().split('+');
    const key = parts[parts.length - 1];
    const needsMod = parts.includes('mod');
    const needsShift = parts.includes('shift');

    function onKeyDown(event) {
      const target = event.target;
      const inField =
        target instanceof HTMLElement &&
        (target.isContentEditable || /^(input|textarea|select)$/i.test(target.tagName));
      if (inField && !allowInInput) return;

      const modPressed = event.metaKey || event.ctrlKey;
      if (needsMod !== modPressed) return;
      if (needsShift !== event.shiftKey) return;
      if (event.key.toLowerCase() !== key) return;

      event.preventDefault();
      handler(event);
    }

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [combo, handler, allowInInput]);
}
