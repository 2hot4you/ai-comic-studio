'use client';

import { useState, useRef, useCallback, useMemo } from 'react';
import { cn } from '@/lib/cn';
import type { StoryboardWithAssets } from '@/services/storyboards';
import type { TimelineClip } from '@/services/compose';
import { Film, Mic2, Music, MessageSquare, Plus, GripVertical, ZoomIn, ZoomOut } from 'lucide-react';

interface TimelineEditorProps {
  storyboards: StoryboardWithAssets[];
  videoClips: TimelineClip[];
  audioClips: TimelineClip[];
  bgmClips: TimelineClip[];
  subtitleClips: TimelineClip[];
  totalDuration: number;
  currentTime: number;
  onCurrentTimeChange: (time: number) => void;
  onClipReorder: (trackType: string, clipId: string, newOrder: number) => void;
  onClipDurationChange: (trackType: string, clipId: string, startTime: number, endTime: number) => void;
  onTransitionClick: (beforeClipId: string, afterClipId: string) => void;
  onClipSelect: (clipId: string, trackType: string) => void;
  selectedClipId: string | null;
}

const TRACK_HEIGHT = 48;
const HEADER_WIDTH = 120;
const MIN_ZOOM = 20; // px per second
const MAX_ZOOM = 200;

const TRACK_CONFIG = [
  { type: 'video', label: '视频轨', icon: Film, color: 'bg-accent' },
  { type: 'audio', label: '配音轨', icon: Mic2, color: 'bg-[#ffb1c1]' },
  { type: 'bgm', label: 'BGM 轨', icon: Music, color: 'bg-emerald-500' },
  { type: 'subtitle', label: '字幕轨', icon: MessageSquare, color: 'bg-yellow-500' },
] as const;

export function TimelineEditor({
  storyboards,
  videoClips,
  audioClips,
  bgmClips,
  subtitleClips,
  totalDuration,
  currentTime,
  onCurrentTimeChange,
  onClipReorder: _onClipReorder,
  onClipDurationChange,
  onTransitionClick,
  onClipSelect,
  selectedClipId,
}: TimelineEditorProps) {
  const [zoom, setZoom] = useState(60); // px per second
  const scrollRef = useRef<HTMLDivElement>(null);
  const [dragging, setDragging] = useState<{ clipId: string; trackType: string; startX: number; originalStart: number } | null>(null);

  const timelineWidth = useMemo(() => Math.max(totalDuration * zoom, 800), [totalDuration, zoom]);

  const getClipsForTrack = useCallback((type: string) => {
    switch (type) {
      case 'video': return videoClips;
      case 'audio': return audioClips;
      case 'bgm': return bgmClips;
      case 'subtitle': return subtitleClips;
      default: return [];
    }
  }, [videoClips, audioClips, bgmClips, subtitleClips]);

  // Time ruler ticks
  const ticks = useMemo(() => {
    const interval = zoom > 100 ? 1 : zoom > 50 ? 2 : 5;
    const result: number[] = [];
    for (let t = 0; t <= totalDuration; t += interval) {
      result.push(t);
    }
    return result;
  }, [totalDuration, zoom]);

  const formatTickTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const handleTimelineClick = useCallback((e: React.MouseEvent) => {
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect();
    const x = e.clientX - rect.left;
    if (x >= 0) {
      const time = x / zoom;
      onCurrentTimeChange(Math.max(0, Math.min(time, totalDuration)));
    }
  }, [zoom, totalDuration, onCurrentTimeChange]);

  const handleMouseDown = useCallback((e: React.MouseEvent, clipId: string, trackType: string, clip: TimelineClip) => {
    e.stopPropagation();
    setDragging({ clipId, trackType, startX: e.clientX, originalStart: clip.startTime });
  }, []);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (!dragging) return;
    const dx = e.clientX - dragging.startX;
    const dt = dx / zoom;
    const newStart = Math.max(0, dragging.originalStart + dt);
    const clip = getClipsForTrack(dragging.trackType).find(c => c.id === dragging.clipId);
    if (clip) {
      const clipDuration = clip.endTime - clip.startTime;
      onClipDurationChange(dragging.trackType, dragging.clipId, newStart, newStart + clipDuration);
    }
  }, [dragging, zoom, onClipDurationChange, getClipsForTrack]);

  const handleMouseUp = useCallback(() => {
    setDragging(null);
  }, []);

  return (
    <div
      className="rounded-xl border border-border bg-card"
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* Toolbar */}
      <div className="flex items-center justify-between border-b border-border px-4 py-2">
        <span className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
          时间轴编辑器
        </span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setZoom((z) => Math.max(MIN_ZOOM, z - 20))}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ZoomOut className="h-4 w-4" />
          </button>
          <span className="w-12 text-center text-[10px] font-bold text-muted-foreground">
            {Math.round(zoom)}px/s
          </span>
          <button
            onClick={() => setZoom((z) => Math.min(MAX_ZOOM, z + 20))}
            className="rounded p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ZoomIn className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Timeline Body */}
      <div className="relative overflow-x-auto overflow-y-hidden" ref={scrollRef}>
        {/* Time Ruler */}
        <div className="flex border-b border-border" style={{ height: 32 }}>
          <div className="shrink-0 border-r border-border bg-card" style={{ width: HEADER_WIDTH }} />
          <div className="relative" style={{ width: timelineWidth }} onClick={handleTimelineClick}>
            {ticks.map((t) => (
              <div
                key={t}
                className="absolute top-0 flex h-full flex-col items-center justify-end"
                style={{ left: t * zoom }}
              >
                <span className="text-[9px] text-muted-foreground/60">{formatTickTime(t)}</span>
                <div className="h-2 w-px bg-border" />
              </div>
            ))}
            {/* Playhead */}
            <div
              className="absolute top-0 z-20 h-full w-0.5 bg-accent shadow-[0_0_8px_rgba(93,33,223,0.5)]"
              style={{ left: currentTime * zoom }}
            >
              <div className="absolute -left-1.5 -top-0.5 h-3 w-3.5 rounded-sm bg-accent" style={{ clipPath: 'polygon(0 0, 100% 0, 50% 100%)' }} />
            </div>
          </div>
        </div>

        {/* Tracks */}
        {TRACK_CONFIG.map(({ type, label, icon: Icon, color }) => {
          const clips = getClipsForTrack(type);
          return (
            <div key={type} className="flex border-b border-border last:border-b-0" style={{ height: TRACK_HEIGHT }}>
              {/* Track Header */}
              <div className="flex shrink-0 items-center gap-2 border-r border-border bg-card/50 px-3" style={{ width: HEADER_WIDTH }}>
                <Icon className="h-3.5 w-3.5 text-muted-foreground" />
                <span className="text-[10px] font-bold text-muted-foreground">{label}</span>
              </div>

              {/* Track Content */}
              <div
                className="relative"
                style={{ width: timelineWidth }}
                onClick={handleTimelineClick}
              >
                {clips.map((clip, idx) => {
                  const left = clip.startTime * zoom;
                  const width = Math.max((clip.endTime - clip.startTime) * zoom, 20);
                  const isSelected = clip.id === selectedClipId;
                  const storyboard = type === 'video' ? storyboards.find(s => s.id === clip.storyboardId) : null;

                  return (
                    <div key={clip.id}>
                      {/* Transition marker between video clips */}
                      {type === 'video' && idx > 0 && (
                        <button
                          className="absolute top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 rounded-full border border-border bg-card p-0.5 text-muted-foreground opacity-0 transition-opacity hover:opacity-100"
                          style={{ left: left - 2 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            const prevClip = clips[idx - 1];
                            if (prevClip) onTransitionClick(prevClip.id, clip.id);
                          }}
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      )}

                      {/* Clip */}
                      <div
                        className={cn(
                          'absolute top-1 bottom-1 flex cursor-pointer items-center gap-1 rounded-md px-2 transition-all',
                          color,
                          isSelected ? 'ring-2 ring-white/50 brightness-110' : 'opacity-80 hover:opacity-100',
                        )}
                        style={{ left, width }}
                        onClick={(e) => { e.stopPropagation(); onClipSelect(clip.id, type); }}
                        onMouseDown={(e) => handleMouseDown(e, clip.id, type, clip)}
                      >
                        <GripVertical className="h-3 w-3 shrink-0 opacity-50" />
                        <span className="truncate text-[10px] font-bold text-white">
                          {type === 'video' && storyboard ? `分镜 ${storyboard.sortOrder}` :
                           type === 'subtitle' ? (clip.content || '') :
                           type === 'audio' ? `配音 ${clip.order}` :
                           'BGM'}
                        </span>
                      </div>
                    </div>
                  );
                })}

                {/* Playhead line */}
                <div
                  className="absolute top-0 z-20 h-full w-0.5 bg-accent/30"
                  style={{ left: currentTime * zoom }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
