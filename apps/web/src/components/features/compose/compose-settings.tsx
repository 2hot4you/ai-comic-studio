'use client';

import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { TransitionConfig, BgmConfig, SubtitleConfig } from '@/services/compose';
import { Upload, Play } from 'lucide-react';

interface ComposeSettingsProps {
  transition: TransitionConfig;
  bgm: BgmConfig;
  subtitle: SubtitleConfig;
  onTransitionChange: (config: TransitionConfig) => void;
  onBgmChange: (config: BgmConfig) => void;
  onSubtitleChange: (config: SubtitleConfig) => void;
  onUploadBgm: () => void;
  onPreview: () => void;
  isPreviewing: boolean;
}

const TRANSITIONS = [
  { value: 'fade', label: '淡入淡出' },
  { value: 'cut', label: '硬切' },
  { value: 'dissolve', label: '溶解' },
  { value: 'slide', label: '滑动' },
  { value: 'flash', label: '闪白' },
];

const SUBTITLE_POSITIONS = [
  { value: 'top', label: '顶部' },
  { value: 'center', label: '居中' },
  { value: 'bottom', label: '底部' },
];

const SUBTITLE_ANIMATIONS = [
  { value: 'none', label: '无动画' },
  { value: 'fade', label: '淡入' },
  { value: 'typewriter', label: '打字机' },
];

export function ComposeSettings({
  transition,
  bgm,
  subtitle,
  onTransitionChange,
  onBgmChange,
  onSubtitleChange,
  onUploadBgm,
  onPreview,
  isPreviewing,
}: ComposeSettingsProps) {
  return (
    <div className="space-y-5 rounded-xl border border-border bg-card p-5">
      <h3 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
        合成设置
      </h3>

      {/* Transition */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-widest text-accent">
          转场效果
        </label>
        <Select
          value={transition.type}
          onValueChange={(v) => onTransitionChange({ ...transition, type: v as TransitionConfig['type'] })}
          options={TRANSITIONS}
        />
        <div>
          <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
            转场时长
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={100}
              max={2000}
              step={100}
              value={transition.duration}
              onChange={(e) => onTransitionChange({ ...transition, duration: parseInt(e.target.value) })}
              className="h-1.5 w-full accent-accent"
            />
            <span className="w-12 text-right text-xs font-bold text-foreground">{transition.duration}ms</span>
          </div>
        </div>
      </div>

      <div className="h-px bg-border" />

      {/* BGM */}
      <div className="space-y-3">
        <label className="text-[10px] font-bold uppercase tracking-widest text-accent">
          背景音乐
        </label>
        {bgm.url ? (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/50 p-3">
            <span className="flex-1 truncate text-xs text-foreground">{bgm.name || 'BGM'}</span>
            <button className="text-muted-foreground hover:text-foreground">
              <Play className="h-3.5 w-3.5" />
            </button>
          </div>
        ) : (
          <Button variant="outline" size="sm" className="w-full" onClick={onUploadBgm}>
            <Upload className="h-4 w-4" />
            上传/选择 BGM
          </Button>
        )}
        <div>
          <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
            BGM 音量
          </label>
          <div className="flex items-center gap-2">
            <input
              type="range"
              min={0}
              max={100}
              value={bgm.volume}
              onChange={(e) => onBgmChange({ ...bgm, volume: parseInt(e.target.value) })}
              className="h-1.5 w-full accent-accent"
            />
            <span className="w-10 text-right text-xs font-bold text-foreground">{bgm.volume}%</span>
          </div>
        </div>
        <div className="flex gap-3">
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={bgm.fadeIn}
              onChange={(e) => onBgmChange({ ...bgm, fadeIn: e.target.checked })}
              className="accent-accent"
            />
            淡入
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={bgm.fadeOut}
              onChange={(e) => onBgmChange({ ...bgm, fadeOut: e.target.checked })}
              className="accent-accent"
            />
            淡出
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={bgm.loop}
              onChange={(e) => onBgmChange({ ...bgm, loop: e.target.checked })}
              className="accent-accent"
            />
            循环
          </label>
        </div>
      </div>

      <div className="h-px bg-border" />

      {/* Subtitle */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <label className="text-[10px] font-bold uppercase tracking-widest text-accent">
            字幕
          </label>
          <label className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <input
              type="checkbox"
              checked={subtitle.enabled}
              onChange={(e) => onSubtitleChange({ ...subtitle, enabled: e.target.checked })}
              className="accent-accent"
            />
            开启
          </label>
        </div>
        {subtitle.enabled && (
          <>
            <Select
              label="位置"
              value={subtitle.position}
              onValueChange={(v) => onSubtitleChange({ ...subtitle, position: v as SubtitleConfig['position'] })}
              options={SUBTITLE_POSITIONS}
            />
            <Select
              label="动画"
              value={subtitle.animation}
              onValueChange={(v) => onSubtitleChange({ ...subtitle, animation: v as SubtitleConfig['animation'] })}
              options={SUBTITLE_ANIMATIONS}
            />
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
                字号
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={12}
                  max={48}
                  value={subtitle.fontSize}
                  onChange={(e) => onSubtitleChange({ ...subtitle, fontSize: parseInt(e.target.value) })}
                  className="h-1.5 w-full accent-accent"
                />
                <span className="w-8 text-right text-xs font-bold text-foreground">{subtitle.fontSize}</span>
              </div>
            </div>
            <div className="flex gap-3">
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
                  字色
                </label>
                <input
                  type="color"
                  value={subtitle.color}
                  onChange={(e) => onSubtitleChange({ ...subtitle, color: e.target.value })}
                  className="h-8 w-12 cursor-pointer rounded border border-border"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
                  背景色
                </label>
                <input
                  type="color"
                  value={subtitle.bgColor}
                  onChange={(e) => onSubtitleChange({ ...subtitle, bgColor: e.target.value })}
                  className="h-8 w-12 cursor-pointer rounded border border-border"
                />
              </div>
            </div>
          </>
        )}
      </div>

      <div className="h-px bg-border" />

      <Button
        className="w-full"
        variant="outline"
        onClick={onPreview}
        loading={isPreviewing}
      >
        <Play className="h-4 w-4" />
        预览合成效果
      </Button>
    </div>
  );
}
