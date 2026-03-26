'use client';

import { useState, useEffect } from 'react';

/**
 * 防抖 hook — 延迟返回值的更新
 * @param value 需要防抖的值
 * @param delay 延迟毫秒数（默认 300ms）
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(timer);
  }, [value, delay]);

  return debouncedValue;
}
