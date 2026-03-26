'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { LogOut, Settings, ChevronDown } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/stores/auth.store';

export function UserMenu() {
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  // 点击外部关闭
  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  // 获取首字母 fallback
  const initial = user?.username?.[0]?.toUpperCase() || 'U';
  const isAdmin = user?.role === 'admin';

  return (
    <div className="relative" ref={menuRef}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-md p-1.5 transition-colors hover:bg-muted"
      >
        {/* 头像 */}
        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
          {initial}
        </div>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 text-muted-foreground transition-transform',
            open && 'rotate-180',
          )}
        />
      </button>

      {/* 下拉菜单 */}
      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 overflow-hidden rounded-lg border border-border bg-card shadow-xl">
          {/* 用户信息 */}
          <div className="border-b border-border px-4 py-3">
            <p className="text-sm font-medium text-foreground">{user?.username || '用户'}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {isAdmin ? '管理员' : '编辑者'}
            </p>
          </div>

          {/* 菜单项 */}
          <div className="p-1">
            {isAdmin && (
              <button
                onClick={() => {
                  setOpen(false);
                  router.push('/admin');
                }}
                className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              >
                <Settings className="h-4 w-4" />
                系统管理
              </button>
            )}
            <button
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-sm text-destructive transition-colors hover:bg-red-950/30"
            >
              <LogOut className="h-4 w-4" />
              退出登录
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
