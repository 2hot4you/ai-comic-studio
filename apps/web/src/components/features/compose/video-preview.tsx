'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { cn } from '@/lib/cn';
import { Play, Pause, Volume2, VolumeX, Maximize2, SkipBack, SkipForward } from 'lucide-react';

interface VideoPreviewProps {
  previewUrl: string | null;
  totalDuration: number; // seconds
  currentTime?: number;
  onTimeChange?: (time: number) => void;
  className?: string;
}

export function VideoPreview({ previewUrl, totalDuration, currentTime: externalTime, onTimeChange, className }: VideoPreviewProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [volume, setVolume] = useState(80);
  const [isMuted, setIsMuted] = useState(false);
  const [duration, setDuration] = useState(totalDuration);

  const effectiveTime = externalTime ?? currentTime;

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
  };

  const togglePlay = useCallback(() => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
    } else {
      videoRef.current.play();
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleTimeUpdate = useCallback(() => {
    if (videoRef.current) {
      setCurrentTime(videoRef.current.currentTime);
      onTimeChange?.(videoRef.current.currentTime);
    }
  }, [onTimeChange]);

  const handleSeek = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    setCurrentTime(time);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
    }
    onTimeChange?.(time);
  }, [onTimeChange]);

  const toggleMute = useCallback(() => {
    setIsMuted(!isMuted);
    if (videoRef.current) {
      videoRef.current.muted = !isMuted;
    }
  }, [isMuted]);

  const handleFullscreen = useCallback(() => {
    if (videoRef.current) {
      videoRef.current.requestFullscreen?.();
    }
  }, []);

  useEffect(() => {
    if (videoRef.current) {
      videoRef.current.volume = volume / 100;
    }
  }, [volume]);

  return (
    <div className={cn('overflow-hidden rounded-xl border border-border bg-black', className)}>
      {/* Video Area */}
      <div className="relative aspect-video">
        {previewUrl ? (
          <video
            ref={videoRef}
            src={previewUrl}
            className="h-full w-full object-contain"
            onTimeUpdate={handleTimeUpdate}
            onLoadedMetadata={(e) => setDuration((e.target as HTMLVideoElement).duration || totalDuration)}
            onEnded={() => setIsPlaying(false)}
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center">
            <div className="text-center">
              <div className="mx-auto mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-dashed border-muted-foreground/20">
                <Play className="h-6 w-6 text-muted-foreground/30" />
              </div>
              <p className="text-sm text-muted-foreground/50">预览合成效果后在此播放</p>
            </div>
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="border-t border-border bg-card/80 px-4 py-3">
        {/* Progress Bar */}
        <div className="mb-3">
          <input
            type="range"
            min={0}
            max={duration || 1}
            step={0.1}
            value={effectiveTime}
            onChange={handleSeek}
            className="h-1.5 w-full cursor-pointer accent-accent"
          />
        </div>

        {/* Control Buttons */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={() => { if (videoRef.current) videoRef.current.currentTime = Math.max(0, currentTime - 5); }}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <SkipBack className="h-4 w-4" />
            </button>
            <button
              onClick={togglePlay}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-white shadow-lg shadow-accent/30 transition-transform hover:scale-105"
            >
              {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
            </button>
            <button
              onClick={() => { if (videoRef.current) videoRef.current.currentTime = Math.min(duration, currentTime + 5); }}
              className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
            >
              <SkipForward className="h-4 w-4" />
            </button>
          </div>

          <span className="font-['Space_Grotesk'] text-xs font-bold text-muted-foreground">
            {formatTime(effectiveTime)} / {formatTime(duration)}
          </span>

          <div className="flex items-center gap-2">
            <button onClick={toggleMute} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-foreground">
              {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={100}
              value={isMuted ? 0 : volume}
              onChange={(e) => { setVolume(parseInt(e.target.value)); setIsMuted(false); }}
              className="h-1 w-20 accent-accent"
            />
            <button onClick={handleFullscreen} className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:text-foreground">
              <Maximize2 className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
