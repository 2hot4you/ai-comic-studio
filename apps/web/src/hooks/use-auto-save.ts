'use client';

import { useRef, useCallback, useEffect } from 'react';
import { AUTO_SAVE_INTERVAL } from '@/lib/constants';

/**
 * Auto-save hook — calls save function at regular intervals when content has changed
 */
export function useAutoSave(
  saveFn: () => Promise<void> | void,
  deps: unknown[],
  options?: { interval?: number; enabled?: boolean },
) {
  const { interval = AUTO_SAVE_INTERVAL, enabled = true } = options || {};
  const isDirtyRef = useRef(false);
  const isSavingRef = useRef(false);
  const prevDepsRef = useRef(deps);

  // Track if deps changed (content is dirty)
  useEffect(() => {
    const changed = deps.some((dep, i) => dep !== prevDepsRef.current[i]);
    if (changed) {
      isDirtyRef.current = true;
      prevDepsRef.current = deps;
    }
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps

  const doSave = useCallback(async () => {
    if (!isDirtyRef.current || isSavingRef.current || !enabled) return;
    isSavingRef.current = true;
    try {
      await saveFn();
      isDirtyRef.current = false;
    } catch {
      // silently ignore save errors
    } finally {
      isSavingRef.current = false;
    }
  }, [saveFn, enabled]);

  useEffect(() => {
    if (!enabled) return;
    const timer = setInterval(doSave, interval);
    return () => clearInterval(timer);
  }, [doSave, interval, enabled]);

  return { save: doSave, isDirty: isDirtyRef.current };
}
