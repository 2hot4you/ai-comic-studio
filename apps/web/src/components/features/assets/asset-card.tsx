'use client';

import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import type { Asset } from '@ai-comic/shared';
import {
  MoreHorizontal,
  RefreshCw,
  Upload,
  CheckCircle,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';

interface AssetCardProps {
  asset: Asset;
  onClick: (asset: Asset) => void;
  onGenerate: (id: string) => void;
  onUpload: (id: string) => void;
  onConfirm: (id: string) => void;
  onDelete: (id: string) => void;
}

const statusConfig: Record<string, { label: string; variant: 'success' | 'warning' | 'secondary' | 'default'; icon?: React.ReactNode }> = {
  confirmed: { label: '已确认', variant: 'success', icon: <CheckCircle className="h-3 w-3" /> },
  pending: { label: '待确认', variant: 'warning' },
  generating: { label: '生成中', variant: 'default', icon: <Loader2 className="h-3 w-3 animate-spin" /> },
  generated: { label: '已生成', variant: 'secondary' },
};

export function AssetCard({ asset, onClick, onGenerate, onUpload, onConfirm, onDelete }: AssetCardProps) {
  const status = statusConfig[asset.status] ?? statusConfig['pending']!;

  return (
    <div
      className={cn(
        'group cursor-pointer overflow-hidden rounded-xl border bg-card transition-all duration-300 hover:ring-1 hover:ring-accent/30',
        asset.status === 'confirmed' && 'border-green-500/30',
        asset.status === 'pending' && 'border-dashed border-yellow-500/30',
        asset.status === 'generating' && 'border-accent/30',
        asset.status === 'generated' && 'border-border',
      )}
      onClick={() => onClick(asset)}
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border p-3">
        <div className="flex items-center gap-2">
          <h3 className="font-['Space_Grotesk'] text-sm font-bold text-foreground">{asset.name}</h3>
          <Badge variant={status.variant} className="gap-1">
            {status.icon}
            {status.label}
          </Badge>
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger>
            <MoreHorizontal className="h-4 w-4 text-muted-foreground" />
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => { onGenerate(asset.id); }}>
              <RefreshCw className="h-3.5 w-3.5" />
              重新生成
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { onUpload(asset.id); }}>
              <Upload className="h-3.5 w-3.5" />
              上传图片
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => { onConfirm(asset.id); }}>
              <CheckCircle className="h-3.5 w-3.5" />
              确认资产
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={() => { onDelete(asset.id); }}>
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Image */}
      <div className="aspect-square bg-muted/30 p-3">
        {asset.currentImageUrl ? (
          <img
            src={asset.currentImageUrl}
            alt={asset.name}
            className="h-full w-full rounded-lg object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg border-2 border-dashed border-border">
            {asset.status === 'generating' ? (
              <div className="flex flex-col items-center gap-2">
                <Loader2 className="h-8 w-8 animate-spin text-accent" />
                <span className="text-xs text-muted-foreground">正在生成...</span>
              </div>
            ) : (
              <div className="flex flex-col items-center gap-2">
                <ImageIcon className="h-8 w-8 text-muted-foreground/40" />
                <span className="text-xs text-muted-foreground">暂无图片</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex gap-2 border-t border-border p-3">
        <Button
          variant="secondary"
          size="sm"
          className="flex-1 text-xs"
          onClick={(e) => { e.stopPropagation(); onGenerate(asset.id); }}
        >
          <RefreshCw className="h-3.5 w-3.5" />
          生成
        </Button>
        <Button
          variant="secondary"
          size="sm"
          className="flex-1 text-xs"
          onClick={(e) => { e.stopPropagation(); onUpload(asset.id); }}
        >
          <Upload className="h-3.5 w-3.5" />
          上传
        </Button>
        {asset.status !== 'confirmed' && (
          <Button
            variant="default"
            size="sm"
            className="flex-1 text-xs"
            onClick={(e) => { e.stopPropagation(); onConfirm(asset.id); }}
          >
            <CheckCircle className="h-3.5 w-3.5" />
            确认
          </Button>
        )}
      </div>
    </div>
  );
}
