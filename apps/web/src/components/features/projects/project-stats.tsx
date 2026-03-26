'use client';

import { Folder, Zap, Users, Film } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { useDashboardStats } from '@/hooks/use-projects';

interface StatCard {
  icon: React.ReactNode;
  label: string;
  value: number;
  description: string;
  accentColor: string;
}

export function ProjectStats() {
  const { data: stats, isLoading } = useDashboardStats();

  const cards: StatCard[] = [
    {
      icon: <Folder className="h-5 w-5 text-purple-400" />,
      label: '总项目数',
      value: stats?.totalProjects ?? 0,
      description: '已创建的全部项目',
      accentColor: 'hover:border-purple-500',
    },
    {
      icon: <Zap className="h-5 w-5 text-blue-400" />,
      label: '近期活跃',
      value: stats?.activeProjects ?? 0,
      description: '近 7 天有更新',
      accentColor: 'hover:border-blue-500',
    },
    {
      icon: <Users className="h-5 w-5 text-pink-400" />,
      label: '角色资产',
      value: stats?.totalCharacters ?? 0,
      description: '所有项目中的角色',
      accentColor: 'hover:border-pink-500',
    },
    {
      icon: <Film className="h-5 w-5 text-violet-400" />,
      label: '场景资产',
      value: stats?.totalScenes ?? 0,
      description: '所有项目中的场景',
      accentColor: 'hover:border-violet-500',
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div
            key={i}
            className="bg-surface-low rounded-xl border-b-2 border-transparent p-8"
          >
            <Skeleton className="mb-3 h-5 w-5" />
            <Skeleton className="mb-2 h-4 w-20" />
            <Skeleton className="mb-1 h-8 w-16" />
            <Skeleton className="h-3 w-32" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-surface-low rounded-xl border-b-2 border-transparent p-8 transition-all ${card.accentColor}`}
        >
          <div className="mb-3">{card.icon}</div>
          <p className="text-muted-foreground mb-1 text-sm">{card.label}</p>
          <p className="font-['Space_Grotesk'] text-foreground text-3xl font-bold tracking-tight">
            {card.value}
          </p>
          <p className="text-tertiary mt-1 text-xs">{card.description}</p>
        </div>
      ))}
    </div>
  );
}
