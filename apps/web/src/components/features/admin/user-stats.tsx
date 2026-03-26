'use client';

import { Users, UserCheck, UserX } from 'lucide-react';
import { cn } from '@/lib/cn';

interface StatCardProps {
  icon: typeof Users;
  label: string;
  value: number;
  color: string;
}

function StatCard({ icon: Icon, label, value, color }: StatCardProps) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-4">
      <div className={cn('flex h-12 w-12 items-center justify-center rounded-lg', color)}>
        <Icon className="h-6 w-6" />
      </div>
      <div>
        <p className="text-2xl font-bold text-foreground font-['Space_Grotesk']">{value}</p>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
    </div>
  );
}

export function UserStats({ stats }: { stats?: { total: number; active: number; disabled: number } }) {
  const cards = [
    { icon: Users, label: '总用户', value: stats?.total ?? 0, color: 'bg-accent/15 text-primary' },
    { icon: UserCheck, label: '活跃', value: stats?.active ?? 0, color: 'bg-green-500/15 text-green-400' },
    { icon: UserX, label: '已禁用', value: stats?.disabled ?? 0, color: 'bg-red-500/15 text-red-400' },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
      {cards.map((c) => (
        <StatCard key={c.label} {...c} />
      ))}
    </div>
  );
}
