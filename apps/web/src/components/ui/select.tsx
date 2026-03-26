'use client';

import {
  forwardRef,
  useState,
  useRef,
  useEffect,
  useCallback,
} from 'react';
import { ChevronDown, Check } from 'lucide-react';
import { cn } from '@/lib/cn';

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps {
  value?: string;
  onValueChange?: (value: string) => void;
  options: SelectOption[];
  placeholder?: string;
  label?: string;
  error?: string;
  disabled?: boolean;
  className?: string;
  wrapperClassName?: string;
}

export const Select = forwardRef<HTMLDivElement, SelectProps>(
  (
    {
      value,
      onValueChange,
      options,
      placeholder = '请选择',
      label,
      error,
      disabled,
      className,
      wrapperClassName,
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find((opt) => opt.value === value);

    const handleSelect = useCallback(
      (optValue: string) => {
        onValueChange?.(optValue);
        setOpen(false);
      },
      [onValueChange],
    );

    // Close on outside click
    useEffect(() => {
      if (!open) return;
      const handleClick = (e: MouseEvent) => {
        if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
          setOpen(false);
        }
      };
      document.addEventListener('mousedown', handleClick);
      return () => document.removeEventListener('mousedown', handleClick);
    }, [open]);

    // Close on Escape
    useEffect(() => {
      if (!open) return;
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Escape') setOpen(false);
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [open]);

    return (
      <div ref={ref} className={cn('space-y-1.5', wrapperClassName)}>
        {label && (
          <label className="block text-sm font-medium text-foreground">{label}</label>
        )}
        <div ref={containerRef} className="relative">
          <button
            type="button"
            disabled={disabled}
            className={cn(
              'flex h-10 w-full items-center justify-between rounded-lg border border-border bg-input px-3 py-2 text-sm transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:border-transparent',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error && 'border-destructive focus:ring-destructive',
              className,
            )}
            onClick={() => setOpen(!open)}
          >
            <span className={cn(!selectedOption && 'text-muted-foreground')}>
              {selectedOption ? selectedOption.label : placeholder}
            </span>
            <ChevronDown
              className={cn(
                'h-4 w-4 text-muted-foreground transition-transform',
                open && 'rotate-180',
              )}
            />
          </button>

          {open && (
            <div className="absolute z-50 mt-1 w-full rounded-lg border border-border bg-popover py-1 shadow-lg">
              <div className="max-h-60 overflow-y-auto">
                {options.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    disabled={option.disabled}
                    className={cn(
                      'flex w-full items-center gap-2 px-3 py-2 text-sm text-popover-foreground transition-colors',
                      'hover:bg-muted',
                      option.disabled && 'cursor-not-allowed opacity-50',
                      option.value === value && 'bg-muted',
                    )}
                    onClick={() => handleSelect(option.value)}
                  >
                    <Check
                      className={cn(
                        'h-4 w-4 shrink-0',
                        option.value === value ? 'opacity-100' : 'opacity-0',
                      )}
                    />
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
        {error && <p className="text-xs text-destructive">{error}</p>}
      </div>
    );
  },
);

Select.displayName = 'Select';
