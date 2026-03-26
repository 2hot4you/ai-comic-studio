'use client';

import { ListChecks, Loader2, CheckCircle2, XCircle } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { TaskStats } from '@/services/tasks';

interface TaskStatsCardsProps {
  stats?: TaskStats;
}

const cards = [
  { key: 'queued', label: '排队中', icon: ListChecks, color: 'bg-muted text-muted-foreground' },
  { key: 'running', label: '处理中', icon: Loader2, color: 'bg-yellow-500/15 text-yellow-400' },
  { key: 'completed', label: '已完成', icon: CheckCircle2, color: 'bg-green-500/15 text-green-400' },
  { key: 'failed', label: '失败', icon: XCircle, color: 'bg-red-500/15 text-red-400' },
];

export function TaskStatsCards({ stats }: TaskStatsCardsProps) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {cards.map(({ key, label, icon: Icon, color }) => (
        <div key={key} className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
          <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', color)}>
            <Icon className={cn('h-6 w-6', key === 'running' && 'animate-spin')} />
          </div>
          <div>
            <p className="text-2xl font-bold text-foreground font-['Space_Grotesk']">
              {stats?.[key as keyof TaskStats] ?? 0}
            </p>
            <p className="text-sm text-muted-foreground">{label}</p>
          </div>
        </div>
      ))}
    </div>
  );
}
