'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace.store';
import { useStoryboards } from '@/hooks/use-storyboards';
import {
  useComposition,
  useTimeline,
  useUpdateCompositionConfig,
  usePreviewComposition,
  useExportComposition,
  useExportSequence,
  useExportSubtitles,
  useUploadBgm,
} from '@/hooks/use-compose';
import { useWebSocket } from '@/hooks/use-websocket';
import { VideoPreview } from '@/components/features/compose/video-preview';
import { TimelineEditor } from '@/components/features/compose/timeline-editor';
import { ComposeSettings } from '@/components/features/compose/compose-settings';
import { ExportPanel } from '@/components/features/compose/export-panel';
import { SubtitleEditor } from '@/components/features/compose/subtitle-editor';
import { Badge } from '@/components/ui/badge';
import type { TransitionConfig, BgmConfig, SubtitleConfig, ExportConfig, TimelineClip } from '@/services/compose';
import { AlertTriangle } from 'lucide-react';

export default function ComposePage() {
  const params = useParams<{ projectId: string; episodeId: string }>();
  const { currentEpisodeId } = useWorkspaceStore();
  const episodeId = params.episodeId || currentEpisodeId || '';

  // Queries
  const { data: storyboards = [] } = useStoryboards(episodeId);
  const { data: composition } = useComposition(episodeId);
  const { data: timeline = [] } = useTimeline(episodeId);

  // Mutations
  const updateConfig = useUpdateCompositionConfig(episodeId);
  const previewComposition = usePreviewComposition(episodeId);
  const exportComposition = useExportComposition(episodeId);
  const exportSequence = useExportSequence(episodeId);
  const exportSubtitles = useExportSubtitles(episodeId);
  const uploadBgm = useUploadBgm(episodeId);

  // WebSocket for progress
  const [exportProgress, setExportProgress] = useState(0);
  useWebSocket({
    episodeId,
    onTaskProgress: (p) => {
      if (p.type === 'composition_export' || p.type === 'composition_preview') {
        setExportProgress(p.progress);
      }
    },
  });

  // Timeline state
  const [currentTime, setCurrentTime] = useState(0);
  const [selectedClipId, setSelectedClipId] = useState<string | null>(null);
  const [subtitleEditorOpen, setSubtitleEditorOpen] = useState(false);
  const [editingSubtitleClip, setEditingSubtitleClip] = useState<TimelineClip | null>(null);

  // Config state (from composition or defaults)
  const [transition, setTransition] = useState<TransitionConfig>(
    composition?.config?.transition || { type: 'fade', duration: 500, applyToAll: true },
  );
  const [bgm, setBgm] = useState<BgmConfig>(
    composition?.config?.bgm || { url: null, name: null, volume: 60, fadeIn: true, fadeOut: true, loop: false },
  );
  const [subtitle, setSubtitle] = useState<SubtitleConfig>(
    composition?.config?.subtitle || {
      enabled: true,
      fontFamily: 'sans-serif',
      fontSize: 24,
      color: '#ffffff',
      bgColor: '#000000',
      bgOpacity: 60,
      position: 'bottom',
      animation: 'fade',
    },
  );

  // Derive tracks from timeline data
  const videoClips = useMemo(() => timeline.find(t => t.type === 'video')?.clips || [], [timeline]);
  const audioClips = useMemo(() => timeline.find(t => t.type === 'audio')?.clips || [], [timeline]);
  const bgmClips = useMemo(() => timeline.find(t => t.type === 'bgm')?.clips || [], [timeline]);
  const subtitleClips = useMemo(() => timeline.find(t => t.type === 'subtitle')?.clips || [], [timeline]);

  // Total duration from storyboards
  const totalDuration = useMemo(() => {
    return storyboards.reduce((acc, s) => acc + (s.duration || 3), 0);
  }, [storyboards]);

  // Count ungenerated storyboards
  const ungeneratedCount = storyboards.filter(
    (s) => s.status !== 'generated' && s.status !== 'composed',
  ).length;

  // Handlers
  const handleTransitionChange = useCallback((config: TransitionConfig) => {
    setTransition(config);
    updateConfig.mutate({ transition: config });
  }, [updateConfig]);

  const handleBgmChange = useCallback((config: BgmConfig) => {
    setBgm(config);
    updateConfig.mutate({ bgm: config });
  }, [updateConfig]);

  const handleSubtitleChange = useCallback((config: SubtitleConfig) => {
    setSubtitle(config);
    updateConfig.mutate({ subtitle: config });
  }, [updateConfig]);

  const handleUploadBgm = useCallback(() => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'audio/*';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        uploadBgm.mutate(formData, {
          onSuccess: (res) => {
            setBgm((prev) => ({ ...prev, url: res.data.url, name: res.data.name }));
          },
        });
      }
    };
    input.click();
  }, [uploadBgm]);

  const handlePreview = useCallback(() => {
    previewComposition.mutate();
  }, [previewComposition]);

  const handleExport = useCallback((config: ExportConfig) => {
    setExportProgress(0);
    exportComposition.mutate(config);
  }, [exportComposition]);

  const handleExportSequence = useCallback(() => {
    exportSequence.mutate();
  }, [exportSequence]);

  const handleExportSubtitles = useCallback((format: 'srt' | 'ass') => {
    exportSubtitles.mutate(format);
  }, [exportSubtitles]);

  const handleClipSelect = useCallback((clipId: string, trackType: string) => {
    setSelectedClipId(clipId);
    if (trackType === 'subtitle') {
      const clip = subtitleClips.find(c => c.id === clipId);
      if (clip) {
        setEditingSubtitleClip(clip);
        setSubtitleEditorOpen(true);
      }
    }
  }, [subtitleClips]);

  return (
    <div className="flex flex-1 flex-col overflow-y-auto">
      <div className="mx-auto w-full max-w-7xl px-8 py-6">
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h1 className="font-['Space_Grotesk'] text-2xl font-bold tracking-tighter text-foreground">
              成片与导出
            </h1>
            <Badge variant="secondary">
              分镜: {storyboards.length} 个 · 总时长: {Math.round(totalDuration)}s
            </Badge>
          </div>
        </div>

        {/* Warning for ungenerated storyboards */}
        {ungeneratedCount > 0 && (
          <div className="mb-6 flex items-center gap-3 rounded-lg border border-yellow-500/30 bg-yellow-500/10 px-4 py-3">
            <AlertTriangle className="h-5 w-5 shrink-0 text-yellow-500" />
            <span className="text-sm text-yellow-400">
              有 {ungeneratedCount} 个分镜尚未生成视频，合成结果可能不完整
            </span>
          </div>
        )}

        {/* Video Preview */}
        <VideoPreview
          previewUrl={composition?.outputUrl || null}
          totalDuration={totalDuration}
          currentTime={currentTime}
          onTimeChange={setCurrentTime}
          className="mb-6"
        />

        {/* Timeline Editor */}
        <div className="mb-6">
          <TimelineEditor
            storyboards={storyboards}
            videoClips={videoClips}
            audioClips={audioClips}
            bgmClips={bgmClips}
            subtitleClips={subtitleClips}
            totalDuration={totalDuration}
            currentTime={currentTime}
            onCurrentTimeChange={setCurrentTime}
            onClipReorder={() => {}}
            onClipDurationChange={() => {}}
            onTransitionClick={() => {}}
            onClipSelect={handleClipSelect}
            selectedClipId={selectedClipId}
          />
        </div>

        {/* Settings + Export */}
        <div className="grid grid-cols-2 gap-6">
          <ComposeSettings
            transition={transition}
            bgm={bgm}
            subtitle={subtitle}
            onTransitionChange={handleTransitionChange}
            onBgmChange={handleBgmChange}
            onSubtitleChange={handleSubtitleChange}
            onUploadBgm={handleUploadBgm}
            onPreview={handlePreview}
            isPreviewing={previewComposition.isPending}
          />
          <ExportPanel
            onExport={handleExport}
            onExportSequence={handleExportSequence}
            onExportSubtitles={handleExportSubtitles}
            isExporting={exportComposition.isPending}
            isExportingSequence={exportSequence.isPending}
            exportProgress={exportProgress}
          />
        </div>
      </div>

      {/* Subtitle Editor Dialog */}
      <SubtitleEditor
        open={subtitleEditorOpen}
        onOpenChange={setSubtitleEditorOpen}
        clip={editingSubtitleClip}
        onSave={() => {}}
      />
    </div>
  );
}
