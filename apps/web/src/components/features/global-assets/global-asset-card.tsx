'use client';

import { Image as ImageIcon } from 'lucide-react';
import type { Asset } from '@ai-comic/shared';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/cn';

const typeLabels: Record<string, string> = {
  character: '角色',
  scene: '场景',
  prop: '道具',
};

const typeColors: Record<string, string> = {
  character: 'bg-primary/15 text-primary',
  scene: 'bg-secondary/15 text-secondary',
  prop: 'bg-tertiary/15 text-tertiary',
};

interface GlobalAssetCardProps {
  asset: Asset;
  onClick: (asset: Asset) => void;
  selected?: boolean;
  onSelect?: (asset: Asset) => void;
}

export function GlobalAssetCard({ asset, onClick, selected, onSelect }: GlobalAssetCardProps) {
  return (
    <div
      className={cn(
        'group relative cursor-pointer overflow-hidden rounded-xl border transition-all',
        selected
          ? 'border-accent ring-2 ring-accent/30'
          : 'border-border hover:border-accent/40 hover:shadow-lg hover:shadow-accent/5',
      )}
      onClick={() => onClick(asset)}
    >
      {/* Selection checkbox */}
      {onSelect && (
        <div
          className="absolute left-2 top-2 z-10"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(asset);
          }}
        >
          <div
            className={cn(
              'flex h-5 w-5 items-center justify-center rounded border transition-colors',
              selected
                ? 'border-accent bg-accent text-white'
                : 'border-border bg-card/80 backdrop-blur-sm hover:border-accent',
            )}
          >
            {selected && (
              <svg className="h-3 w-3" viewBox="0 0 12 12" fill="none">
                <path
                  d="M2 6L5 9L10 3"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </div>
        </div>
      )}

      {/* Image */}
      <div className="relative aspect-square overflow-hidden bg-surface-high">
        {asset.currentImageUrl ? (
          <img
            src={asset.currentImageUrl}
            alt={asset.name}
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
          </div>
        )}
        {/* Type badge overlay */}
        <div className="absolute right-2 top-2">
          <Badge className={cn('text-xs', typeColors[asset.type])}>
            {typeLabels[asset.type]}
          </Badge>
        </div>
      </div>

      {/* Info */}
      <div className="p-3">
        <h3 className="truncate text-sm font-medium text-foreground">{asset.name}</h3>
        {/* Tags */}
        {asset.tags && asset.tags.length > 0 && (
          <div className="mt-1.5 flex flex-wrap gap-1">
            {asset.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center rounded-md bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground"
              >
                {tag}
              </span>
            ))}
            {asset.tags.length > 3 && (
              <span className="text-[10px] text-muted-foreground">+{asset.tags.length - 3}</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
