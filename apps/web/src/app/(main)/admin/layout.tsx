'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuthStore } from '@/stores/auth.store';
import { TopNav } from '@/components/layout/top-nav';
import { cn } from '@/lib/cn';
import {
  Users,
  Cpu,
  Settings,
  ScrollText,
  ArrowLeft,
} from 'lucide-react';

const adminMenuItems = [
  { href: '/admin/users', label: '用户管理', icon: Users },
  { href: '/admin/models', label: 'AI 模型配置', icon: Cpu },
  { href: '/admin/settings', label: '系统设置', icon: Settings },
  { href: '/admin/logs', label: '操作日志', icon: ScrollText },
];

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, user } = useAuthStore();
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      router.replace('/login');
    } else if (user?.role !== 'admin') {
      router.replace('/projects');
    } else {
      setChecked(true);
    }
  }, [isAuthenticated, user, router]);

  if (!checked) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-accent border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <TopNav />
      <div className="flex pt-16">
        {/* Admin Sidebar */}
        <aside className="fixed left-0 top-16 bottom-0 z-30 flex w-56 flex-col border-r border-border bg-card">
          <div className="p-4">
            <Link
              href="/projects"
              className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              返回项目库
            </Link>
            <p className="mt-3 font-['Space_Grotesk'] text-sm font-bold text-foreground">
              系统管理
            </p>
          </div>
          <div className="mx-4 border-t border-border" />
          <nav className="flex-1 space-y-1 p-3">
            {adminMenuItems.map((item) => {
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-accent/15 text-primary'
                      : 'text-muted-foreground hover:bg-muted hover:text-foreground',
                  )}
                >
                  <item.icon className="h-4 w-4 shrink-0" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </aside>

        {/* Main Content */}
        <main className="ml-56 flex min-h-[calc(100vh-4rem)] flex-1 flex-col">
          {children}
        </main>
      </div>
    </div>
  );
}
