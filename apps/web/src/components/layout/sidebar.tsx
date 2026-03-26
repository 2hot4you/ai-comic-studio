'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  ArrowLeft,
  FileText,
  Drama,
  Clapperboard,
  Package,
  Lightbulb,
  LogOut,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/stores/auth.store';
import { useWorkspaceStore } from '@/stores/workspace.store';

const menuItems = [
  { icon: FileText, label: '剧本与故事', segment: 'script' },
  { icon: Drama, label: '角色与场景', segment: 'assets' },
  { icon: Clapperboard, label: '导演工作台', segment: 'director' },
  { icon: Package, label: '成片与导出', segment: 'compose' },
  { icon: Lightbulb, label: '提示词管理', segment: 'prompts' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, clearAuth } = useAuthStore();
  const { currentProjectId, currentEpisodeId } = useWorkspaceStore();

  const basePath = currentProjectId && currentEpisodeId
    ? `/projects/${currentProjectId}/episodes/${currentEpisodeId}`
    : '';

  const handleLogout = () => {
    clearAuth();
    router.push('/login');
  };

  return (
    <aside className="fixed left-0 top-0 bottom-0 z-40 flex w-60 flex-col border-r border-border bg-card">
      {/* 顶部 */}
      <div className="space-y-3 p-4">
        {currentProjectId && (
          <Link
            href={`/projects/${currentProjectId}`}
            className="flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            返回项目概览
          </Link>
        )}

        <div>
          <p className="font-['Space_Grotesk'] text-sm font-bold text-foreground">
            项目工作台
          </p>
          {currentProjectId && currentEpisodeId && (
            <p className="mt-0.5 text-xs text-muted-foreground">
              项目 · 集工作台
            </p>
          )}
        </div>
      </div>

      {/* 分隔线 */}
      <div className="mx-4 border-t border-border" />

      {/* 菜单项 */}
      <nav className="flex-1 space-y-1 p-3">
        {menuItems.map((item) => {
          const href = basePath ? `${basePath}/${item.segment}` : '#';
          const isActive = pathname.includes(`/${item.segment}`);

          return (
            <Link
              key={item.segment}
              href={href}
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

      {/* 底部用户信息 */}
      <div className="border-t border-border p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-accent text-sm font-bold text-white">
              {user?.username?.[0]?.toUpperCase() || 'U'}
            </div>
            <div>
              <p className="text-sm font-medium text-foreground">{user?.username || '用户'}</p>
              <p className="text-xs text-muted-foreground">
                {user?.role === 'admin' ? '管理员' : '编辑者'}
              </p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="rounded-md p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-destructive"
            title="退出登录"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </aside>
  );
}
