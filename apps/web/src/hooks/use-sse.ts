'use client';

import { useState, useCallback, useRef } from 'react';

interface UseSSEOptions<T> {
  onChunk?: (event: T) => void;
  onDone?: (fullData: T[]) => void;
  onError?: (error: string) => void;
}

interface UseSSEReturn<T> {
  data: T[];
  isStreaming: boolean;
  error: string | null;
  progress: number;
  start: (generator: AsyncGenerator<T>) => Promise<void>;
  stop: () => void;
  reset: () => void;
}

export function useSSE<T extends { type: string; data?: any; progress?: number }>(
  options?: UseSSEOptions<T>,
): UseSSEReturn<T> {
  const [data, setData] = useState<T[]>([]);
  const [isStreaming, setIsStreaming] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [progress, setProgress] = useState(0);
  const abortRef = useRef(false);

  const reset = useCallback(() => {
    setData([]);
    setIsStreaming(false);
    setError(null);
    setProgress(0);
    abortRef.current = false;
  }, []);

  const stop = useCallback(() => {
    abortRef.current = true;
  }, []);

  const start = useCallback(
    async (generator: AsyncGenerator<T>) => {
      reset();
      setIsStreaming(true);
      const events: T[] = [];

      try {
        for await (const event of generator) {
          if (abortRef.current) break;

          events.push(event);
          setData([...events]);

          if (event.progress !== undefined) {
            setProgress(event.progress);
          }

          if (event.type === 'error') {
            setError(event.data || 'Unknown error');
            options?.onError?.(event.data || 'Unknown error');
            break;
          }

          if (event.type === 'done') {
            setProgress(100);
            options?.onDone?.(events);
            break;
          }

          options?.onChunk?.(event);
        }
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'Stream error';
        setError(msg);
        options?.onError?.(msg);
      } finally {
        setIsStreaming(false);
      }
    },
    [options, reset],
  );

  return { data, isStreaming, error, progress, start, stop, reset };
}
