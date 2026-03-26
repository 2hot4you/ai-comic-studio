'use client';

import {
  createContext,
  useContext,
  useState,
  useRef,
  useEffect,
  useCallback,
  type ReactNode,
} from 'react';
import { cn } from '@/lib/cn';

/* ─── Context ─── */
interface DropdownMenuContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DropdownMenuContext = createContext<DropdownMenuContextValue | null>(null);

function useDropdownMenu() {
  const ctx = useContext(DropdownMenuContext);
  if (!ctx) throw new Error('DropdownMenu components must be used within a DropdownMenu');
  return ctx;
}

/* ─── Root ─── */
export function DropdownMenu({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenuContext.Provider value={{ open, setOpen }}>
      <div className="relative inline-block">{children}</div>
    </DropdownMenuContext.Provider>
  );
}

/* ─── Trigger ─── */
export function DropdownMenuTrigger({
  children,
  className,
  asChild,
}: {
  children: ReactNode;
  className?: string;
  asChild?: boolean;
}) {
  const { open, setOpen } = useDropdownMenu();

  const handleClick = () => setOpen(!open);

  if (asChild) {
    // Wrap the child with onClick
    return (
      <div className={cn('cursor-pointer', className)} onClick={handleClick}>
        {children}
      </div>
    );
  }

  return (
    <button
      type="button"
      className={cn('cursor-pointer', className)}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}

/* ─── Content ─── */
export function DropdownMenuContent({
  children,
  className,
  align = 'end',
}: {
  children: ReactNode;
  className?: string;
  align?: 'start' | 'center' | 'end';
}) {
  const { open, setOpen } = useDropdownMenu();
  const contentRef = useRef<HTMLDivElement>(null);

  const handleClickOutside = useCallback(
    (e: MouseEvent) => {
      if (contentRef.current && !contentRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    },
    [setOpen],
  );

  useEffect(() => {
    if (!open) return;
    // Small delay to avoid immediate close from trigger click
    const timer = setTimeout(() => {
      document.addEventListener('mousedown', handleClickOutside);
    }, 0);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [open, handleClickOutside]);

  if (!open) return null;

  const alignClass = {
    start: 'left-0',
    center: 'left-1/2 -translate-x-1/2',
    end: 'right-0',
  }[align];

  return (
    <div
      ref={contentRef}
      className={cn(
        'absolute z-50 mt-1 min-w-[8rem] rounded-lg border border-border bg-popover py-1 text-popover-foreground shadow-lg',
        alignClass,
        className,
      )}
    >
      {children}
    </div>
  );
}

/* ─── Item ─── */
export function DropdownMenuItem({
  children,
  className,
  disabled,
  destructive,
  onClick,
}: {
  children: ReactNode;
  className?: string;
  disabled?: boolean;
  destructive?: boolean;
  onClick?: () => void;
}) {
  const { setOpen } = useDropdownMenu();

  const handleClick = () => {
    if (disabled) return;
    onClick?.();
    setOpen(false);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      className={cn(
        'flex w-full items-center gap-2 px-3 py-2 text-sm transition-colors',
        'hover:bg-muted',
        disabled && 'cursor-not-allowed opacity-50',
        destructive && 'text-destructive hover:bg-destructive/10',
        className,
      )}
      onClick={handleClick}
    >
      {children}
    </button>
  );
}

/* ─── Separator ─── */
export function DropdownMenuSeparator({ className }: { className?: string }) {
  return <div className={cn('my-1 h-px bg-border', className)} />;
}

/* ─── Label ─── */
export function DropdownMenuLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn('px-3 py-1.5 text-xs font-semibold text-muted-foreground', className)}>
      {children}
    </div>
  );
}
