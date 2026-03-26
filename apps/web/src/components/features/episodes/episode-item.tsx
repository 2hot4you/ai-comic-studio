'use client';

import { useRouter } from 'next/navigation';
import { FileText, Trash2, Clock, ArrowRight } from 'lucide-react';
import type { Episode } from '@ai-comic/shared';
import { formatRelativeTime } from '@/lib/format';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useState } from 'react';
import { useDeleteEpisode } from '@/hooks/use-seasons';

interface EpisodeItemProps {
  episode: Episode;
  projectId: string;
  index: number;
}

export function EpisodeItem({ episode, projectId, index }: EpisodeItemProps) {
  const router = useRouter();
  const deleteEpisode = useDeleteEpisode();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleEnterWorkspace = () => {
    router.push(
      `/projects/${projectId}/episodes/${episode.id}/script`,
    );
  };

  const handleDelete = async () => {
    await deleteEpisode.mutateAsync({
      id: episode.id,
      projectId,
    });
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div className="flex items-center justify-between rounded-lg bg-surface-container/50 px-4 py-3 transition-colors hover:bg-surface-container">
        {/* 左侧：图标 + 标题 */}
        <div className="flex items-center gap-3">
          <FileText className="h-4 w-4 text-muted-foreground" />
          <span className="text-sm font-medium text-foreground">
            第 {index + 1} 集 — {episode.title}
          </span>
        </div>

        {/* 中间：时间 */}
        <div className="hidden items-center gap-1 text-xs text-muted-foreground md:flex">
          <Clock className="h-3 w-3" />
          <span>{formatRelativeTime(episode.updatedAt)}</span>
        </div>

        {/* 右侧：操作 */}
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={handleEnterWorkspace}
            className="gap-1.5 text-primary"
          >
            进入工作台
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 text-muted-foreground hover:text-destructive"
            onClick={() => setShowDeleteConfirm(true)}
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <ConfirmDialog
        title="删除集"
        description={`确定要删除「第 ${index + 1} 集 — ${episode.title}」吗？此操作不可撤销。`}
        onConfirm={handleDelete}
        variant="danger"
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
      />
    </>
  );
}
