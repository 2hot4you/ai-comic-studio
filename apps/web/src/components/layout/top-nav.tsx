'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Sparkles, FolderOpen, Image, ListTodo, Bell } from 'lucide-react';
import { cn } from '@/lib/cn';
import { UserMenu } from './user-menu';

const navLinks = [
  { href: '/projects', label: '项目库', icon: FolderOpen },
  { href: '/assets', label: '资产库', icon: Image },
  { href: '/tasks', label: '任务中心', icon: ListTodo },
];

export function TopNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed top-0 right-0 left-0 z-50 flex h-16 items-center border-b border-border bg-card/80 px-6 backdrop-blur-md">
      {/* 左侧 Logo */}
      <Link href="/projects" className="flex shrink-0 items-center gap-2.5">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-accent to-primary">
          <Sparkles className="h-4 w-4 text-white" />
        </div>
        <span className="font-['Space_Grotesk'] text-lg font-bold text-foreground">
          AI Comic Studio
        </span>
      </Link>

      {/* 中间导航链接 */}
      <div className="ml-12 flex items-center gap-1">
        {navLinks.map((link) => {
          const isActive = pathname.startsWith(link.href);
          return (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'relative flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
                isActive
                  ? 'text-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              <link.icon className="h-4 w-4" />
              {link.label}
              {isActive && (
                <span className="absolute bottom-0 left-3 right-3 h-0.5 rounded-full bg-accent" />
              )}
            </Link>
          );
        })}
      </div>

      {/* 右侧操作区 */}
      <div className="ml-auto flex items-center gap-3">
        <button className="relative rounded-md p-2 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground">
          <Bell className="h-5 w-5" />
        </button>
        <UserMenu />
      </div>
    </nav>
  );
}
