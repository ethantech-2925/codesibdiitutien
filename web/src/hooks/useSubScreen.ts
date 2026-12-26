// Shared sub-screen behavior (T06): focus the first control on mount and
// Escape = back (DESIGN.md §7 "predictable back"). Used by all flow panels.
import { useEffect, useRef } from 'react';

export function useSubScreen<T extends HTMLElement>(onBack: () => void) {
  const ref = useRef<T | null>(null);

  useEffect(() => {
    ref.current?.querySelector<HTMLButtonElement>('button')?.focus();
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') onBack();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onBack]);

  return ref;
}
