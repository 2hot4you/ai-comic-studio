'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace.store';
import {
  useStoryboards,
  useUpdateStoryboard,
  useCreateStoryboard,
  useGenerateVideo,
  useGenerateVoiceover,
  useBatchGenerateVideo,
} from '@/hooks/use-storyboards';
import { useAssets } from '@/hooks/use-assets';
import { Filmstrip } from '@/components/features/director/filmstrip';
import { StoryboardDetail } from '@/components/features/director/storyboard-detail';
import { EmptyState } from '@/components/shared/empty-state';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clapperboard, Plus, Zap } from 'lucide-react';

export default function DirectorPage() {
  const params = useParams<{ projectId: string; episodeId: string }>();
  const { currentEpisodeId } = useWorkspaceStore();
  const episodeId = params.episodeId || currentEpisodeId || '';

  const [activeStoryboardId, setActiveStoryboardId] = useState<string | null>(null);

  // Queries
  const { data: storyboards = [] } = useStoryboards(episodeId);
  const { data: allAssets = [] } = useAssets(episodeId);

  // Mutations
  const updateStoryboard = useUpdateStoryboard();
  const createStoryboard = useCreateStoryboard(episodeId);
  const generateVideo = useGenerateVideo();
  const generateVoiceover = useGenerateVoiceover();
  const batchGenerate = useBatchGenerateVideo();

  // Auto-select first storyboard
  const activeStoryboard = useMemo(() => {
    if (storyboards.length === 0) return null;
    if (activeStoryboardId) {
      return storyboards.find((s) => s.id === activeStoryboardId) || storyboards[0];
    }
    return storyboards[0];
  }, [storyboards, activeStoryboardId]);

  // Stats
  const completedCount = storyboards.filter(
    (s) => s.status === 'generated' || s.status === 'composed',
  ).length;
  const pendingVideoIds = storyboards
    .filter((s) => s.status === 'draft' || s.status === 'pending')
    .map((s) => s.id);

  // Handlers
  const handleSceneDescChange = useCallback(
    (id: string, desc: string) => {
      updateStoryboard.mutate({ id, dto: { sceneDescription: desc } });
    },
    [updateStoryboard],
  );

  const handleCameraChange = useCallback(
    (id: string, camera: string) => {
      updateStoryboard.mutate({ id, dto: { cameraMovement: camera } });
    },
    [updateStoryboard],
  );

  const handleDialogueChange = useCallback(
    (id: string, dialogue: { speaker: string; text: string }[]) => {
      updateStoryboard.mutate({ id, dto: { dialogue } });
    },
    [updateStoryboard],
  );

  const handleActionChange = useCallback(
    (id: string, action: string) => {
      updateStoryboard.mutate({ id, dto: { actionDescription: action } });
    },
    [updateStoryboard],
  );

  const handleDurationChange = useCallback(
    (id: string, duration: number) => {
      updateStoryboard.mutate({ id, dto: { duration } });
    },
    [updateStoryboard],
  );

  const handleGenerateVideo = useCallback(
    (id: string) => generateVideo.mutate(id),
    [generateVideo],
  );

  const handleGenerateVoiceover = useCallback(
    (id: string) => generateVoiceover.mutate(id),
    [generateVoiceover],
  );

  const handleBatchGenerate = useCallback(() => {
    if (pendingVideoIds.length > 0) {
      batchGenerate.mutate({ episodeId });
    }
  }, [batchGenerate, pendingVideoIds, episodeId]);

  const handleAddStoryboard = useCallback(() => {
    createStoryboard.mutate({
      sceneDescription: '',
      cameraMovement: 'static',
      duration: 3,
    });
  }, [createStoryboard]);

  if (storyboards.length === 0) {
    return (
      <div className="flex flex-1 items-center justify-center">
        <EmptyState
          icon={<Clapperboard className="h-8 w-8" />}
          title="暂无分镜"
          description="请先在「剧本与故事」页面生成分镜剧本"
          action={{
            label: '添加分镜',
            onClick: handleAddStoryboard,
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-7xl px-8 py-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-['Space_Grotesk'] text-2xl font-bold tracking-tighter text-foreground">
              导演工作台
            </h1>
            <Badge variant="secondary">
              分镜进度: {completedCount}/{storyboards.length} 已完成
            </Badge>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={handleAddStoryboard}>
              <Plus className="h-4 w-4" />
              添加分镜
            </Button>
            <Button
              size="sm"
              onClick={handleBatchGenerate}
              disabled={pendingVideoIds.length === 0}
              loading={batchGenerate.isPending}
            >
              <Zap className="h-4 w-4" />
              全部生成 ({pendingVideoIds.length})
            </Button>
          </div>
        </div>

        {/* Filmstrip */}
        <Filmstrip
          storyboards={storyboards}
          activeId={activeStoryboard?.id || null}
          onSelect={setActiveStoryboardId}
        />

        {/* Active Storyboard Detail */}
        {activeStoryboard && (
          <StoryboardDetail
            storyboard={activeStoryboard}
            episodeAssets={allAssets}
            onSceneDescChange={handleSceneDescChange}
            onCameraChange={handleCameraChange}
            onDialogueChange={handleDialogueChange}
            onActionChange={handleActionChange}
            onDurationChange={handleDurationChange}
            onGenerateVideo={handleGenerateVideo}
            onGenerateVoiceover={handleGenerateVoiceover}
            isGeneratingVideo={generateVideo.isPending}
            isGeneratingVoiceover={generateVoiceover.isPending}
          />
        )}
      </div>
    </div>
  );
}
