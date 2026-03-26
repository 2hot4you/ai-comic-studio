'use client';

import { useState, useMemo } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import type { StoryboardWithAssets } from '@/services/storyboards';
import { Video, Mic2, Zap } from 'lucide-react';

interface BatchGenerateDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  storyboards: StoryboardWithAssets[];
  onBatchVideo: (ids: string[]) => void;
  onBatchVoiceover: (ids: string[]) => void;
  isBatchingVideo: boolean;
  isBatchingVoiceover: boolean;
}

export function BatchGenerateDialog({
  open,
  onOpenChange,
  storyboards,
  onBatchVideo,
  onBatchVoiceover,
  isBatchingVideo,
  isBatchingVoiceover,
}: BatchGenerateDialogProps) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const pendingStoryboards = useMemo(
    () => storyboards.filter((s) => s.status === 'draft' || s.status === 'pending'),
    [storyboards],
  );

  const toggleAll = () => {
    if (selectedIds.size === pendingStoryboards.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(pendingStoryboards.map((s) => s.id)));
    }
  };

  const toggle = (id: string) => {
    const next = new Set(selectedIds);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setSelectedIds(next);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-accent" />
            批量生成
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              待处理分镜: {pendingStoryboards.length} 个
            </span>
            <button
              onClick={toggleAll}
              className="text-xs font-bold text-accent hover:underline"
            >
              {selectedIds.size === pendingStoryboards.length ? '取消全选' : '全选'}
            </button>
          </div>

          <div className="max-h-64 space-y-1.5 overflow-y-auto">
            {pendingStoryboards.map((sb) => (
              <label
                key={sb.id}
                className="flex cursor-pointer items-center gap-3 rounded-lg border border-border p-3 transition-colors hover:bg-muted/50"
              >
                <input
                  type="checkbox"
                  checked={selectedIds.has(sb.id)}
                  onChange={() => toggle(sb.id)}
                  className="accent-accent"
                />
                <span className="flex h-6 w-6 items-center justify-center rounded bg-accent/20 text-xs font-bold text-accent">
                  {sb.sortOrder}
                </span>
                <span className="flex-1 truncate text-sm text-foreground">
                  {sb.sceneDescription || `分镜 ${sb.sortOrder}`}
                </span>
                <Badge variant="secondary" className="text-[9px]">
                  {sb.duration}s
                </Badge>
              </label>
            ))}
          </div>
        </div>

        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button
            className="w-full"
            onClick={() => onBatchVideo(Array.from(selectedIds))}
            loading={isBatchingVideo}
            disabled={selectedIds.size === 0}
          >
            <Video className="h-4 w-4" />
            批量生成视频 ({selectedIds.size})
          </Button>
          <Button
            variant="outline"
            className="w-full"
            onClick={() => onBatchVoiceover(Array.from(selectedIds))}
            loading={isBatchingVoiceover}
            disabled={selectedIds.size === 0}
          >
            <Mic2 className="h-4 w-4" />
            批量生成配音 ({selectedIds.size})
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
