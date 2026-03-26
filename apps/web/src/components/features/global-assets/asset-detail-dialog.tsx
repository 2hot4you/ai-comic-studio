'use client';

import { useState } from 'react';
import {
  X,
  Plus,
  Image as ImageIcon,
} from 'lucide-react';
import type { Asset } from '@ai-comic/shared';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { formatDateTime } from '@/lib/format';
import type { AssetUsageRecord } from '@/services/global-assets';

const typeLabels: Record<string, string> = {
  character: '角色',
  scene: '场景',
  prop: '道具',
};

interface AssetDetailDialogProps {
  asset: Asset | null;
  usage: AssetUsageRecord[];
  onClose: () => void;
  onAddTag: (tag: string) => void;
  onRemoveTag: (tag: string) => void;
  onDelete: () => void;
}

export function AssetDetailDialog({
  asset,
  usage,
  onClose,
  onAddTag,
  onRemoveTag,
  onDelete,
}: AssetDetailDialogProps) {
  const [newTag, setNewTag] = useState('');

  if (!asset) return null;

  const handleAddTag = () => {
    const tag = newTag.trim();
    if (tag && !asset.tags?.includes(tag)) {
      onAddTag(tag);
      setNewTag('');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />

      {/* Content */}
      <div className="relative z-10 flex w-full max-w-3xl overflow-hidden rounded-xl border border-border bg-card shadow-2xl">
        {/* Left: Image */}
        <div className="flex w-1/2 items-center justify-center bg-surface-high p-4">
          {asset.currentImageUrl ? (
            <img
              src={asset.currentImageUrl}
              alt={asset.name}
              className="max-h-[500px] w-full rounded-lg object-contain"
            />
          ) : (
            <div className="flex h-64 w-full items-center justify-center rounded-lg bg-muted">
              <ImageIcon className="h-16 w-16 text-muted-foreground/30" />
            </div>
          )}
        </div>

        {/* Right: Info */}
        <div className="flex w-1/2 flex-col">
          {/* Header */}
          <div className="flex items-start justify-between border-b border-border p-4">
            <div>
              <h2 className="font-['Space_Grotesk'] text-lg font-bold text-foreground">
                {asset.name}
              </h2>
              <div className="mt-1 flex items-center gap-2">
                <Badge variant="outline">{typeLabels[asset.type]}</Badge>
                <span className="text-xs text-muted-foreground">
                  创建于 {formatDateTime(asset.createdAt)}
                </span>
              </div>
            </div>
            <button
              onClick={onClose}
              className="rounded-md p-1 text-muted-foreground hover:text-foreground"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-5">
            {/* Description */}
            {asset.description && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">描述</p>
                <p className="text-sm text-foreground">{asset.description}</p>
              </div>
            )}

            {/* Prompt */}
            {asset.imagePrompt && (
              <div>
                <p className="mb-1 text-xs font-medium uppercase text-muted-foreground">生图提示词</p>
                <p className="rounded-lg bg-surface-high p-2 text-xs text-muted-foreground">
                  {asset.imagePrompt}
                </p>
              </div>
            )}

            {/* Tags */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">标签</p>
              <div className="flex flex-wrap gap-1.5">
                {asset.tags?.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1 pr-1">
                    {tag}
                    <button
                      onClick={() => onRemoveTag(tag)}
                      className="ml-0.5 rounded-sm hover:bg-muted-foreground/20"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
              <div className="mt-2 flex gap-2">
                <Input
                  className="h-8 text-xs"
                  placeholder="添加标签"
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAddTag()}
                />
                <Button variant="outline" size="sm" onClick={handleAddTag} className="h-8">
                  <Plus className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>

            {/* Usage */}
            <div>
              <p className="mb-2 text-xs font-medium uppercase text-muted-foreground">
                使用记录 ({usage.length})
              </p>
              {usage.length === 0 ? (
                <p className="text-xs text-muted-foreground">暂无引用</p>
              ) : (
                <div className="space-y-1.5">
                  {usage.map((u) => (
                    <div
                      key={`${u.projectId}-${u.episodeId}`}
                      className="flex items-center justify-between rounded-lg bg-surface-high px-3 py-2 text-xs"
                    >
                      <span className="text-foreground">
                        {u.projectName} / {u.episodeName}
                      </span>
                      <span className="text-muted-foreground">
                        {u.storyboardCount} 个分镜
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="border-t border-border p-4">
            <Button variant="destructive" size="sm" onClick={onDelete} className="w-full">
              删除资产
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
