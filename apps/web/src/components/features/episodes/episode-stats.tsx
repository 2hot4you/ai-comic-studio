'use client';

import {
  Folder,
  Film,
  Users,
  Image as ImageIcon,
  Package,
} from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import type { ProjectWithStats } from '@ai-comic/shared';

interface EpisodeStatsProps {
  stats: ProjectWithStats | undefined;
  isLoading: boolean;
}

interface StatCard {
  icon: React.ReactNode;
  label: string;
  value: number;
  accentColor: string;
}

export function EpisodeStats({ stats, isLoading }: EpisodeStatsProps) {
  const cards: StatCard[] = [
    {
      icon: <Folder className="h-5 w-5 text-purple-400" />,
      label: '总季数',
      value: stats?.seasonCount ?? 0,
      accentColor: 'hover:border-purple-500',
    },
    {
      icon: <Film className="h-5 w-5 text-blue-400" />,
      label: '总集数',
      value: stats?.episodeCount ?? 0,
      accentColor: 'hover:border-blue-500',
    },
    {
      icon: <Users className="h-5 w-5 text-pink-400" />,
      label: '角色',
      value: stats?.characterCount ?? 0,
      accentColor: 'hover:border-pink-500',
    },
    {
      icon: <ImageIcon className="h-5 w-5 text-emerald-400" />,
      label: '场景',
      value: stats?.sceneCount ?? 0,
      accentColor: 'hover:border-emerald-500',
    },
    {
      icon: <Package className="h-5 w-5 text-amber-400" />,
      label: '道具',
      value: stats?.propCount ?? 0,
      accentColor: 'hover:border-amber-500',
    },
  ];

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="bg-surface-low rounded-xl border-b-2 border-transparent p-6"
          >
            <Skeleton className="mb-2 h-5 w-5" />
            <Skeleton className="mb-1 h-4 w-16" />
            <Skeleton className="h-8 w-12" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
      {cards.map((card) => (
        <div
          key={card.label}
          className={`bg-surface-low rounded-xl border-b-2 border-transparent p-6 transition-all ${card.accentColor}`}
        >
          <div className="mb-2">{card.icon}</div>
          <p className="text-muted-foreground text-sm">{card.label}</p>
          <p className="font-['Space_Grotesk'] text-foreground text-2xl font-bold tracking-tight">
            {card.value}
          </p>
        </div>
      ))}
    </div>
  );
}
