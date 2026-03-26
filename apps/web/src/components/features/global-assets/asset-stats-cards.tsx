'use client';

import { Users, Clapperboard, Package } from 'lucide-react';
import { cn } from '@/lib/cn';
import type { GlobalAssetStats } from '@/services/global-assets';

interface AssetStatsCardsProps {
  stats?: GlobalAssetStats;
  activeType: string;
  onTypeChange: (type: string) => void;
}

const typeCards = [
  { type: 'character', icon: Users, label: '角色', color: 'text-primary' },
  { type: 'scene', icon: Clapperboard, label: '场景', color: 'text-secondary' },
  { type: 'prop', icon: Package, label: '道具', color: 'text-tertiary' },
];

export function AssetStatsCards({ stats, activeType, onTypeChange }: AssetStatsCardsProps) {
  return (
    <div className="grid grid-cols-3 gap-4">
      {typeCards.map(({ type, icon: Icon, label, color }) => {
        const count = stats?.[type as keyof GlobalAssetStats] ?? 0;
        const isActive = activeType === type;
        return (
          <button
            key={type}
            onClick={() => onTypeChange(type)}
            className={cn(
              'flex items-center gap-4 rounded-xl border p-4 transition-all',
              isActive
                ? 'border-accent bg-accent/10 shadow-sm shadow-accent/10'
                : 'border-border bg-card hover:border-accent/30',
            )}
          >
            <div
              className={cn(
                'flex h-12 w-12 items-center justify-center rounded-lg',
                isActive ? 'bg-accent/20' : 'bg-muted',
              )}
            >
              <Icon className={cn('h-6 w-6', isActive ? color : 'text-muted-foreground')} />
            </div>
            <div className="text-left">
              <p className="text-2xl font-bold text-foreground font-['Space_Grotesk']">
                {count}
              </p>
              <p className="text-sm text-muted-foreground">{label}</p>
            </div>
          </button>
        );
      })}
    </div>
  );
}
