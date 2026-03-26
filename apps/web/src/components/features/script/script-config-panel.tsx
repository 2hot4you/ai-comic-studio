'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import {
  VISUAL_STYLE_PRESETS,
  ASPECT_RATIOS,
  LANGUAGES,
  DURATIONS,
} from '@/lib/constants';
import { Upload, Zap, Layers } from 'lucide-react';

interface ScriptConfigPanelProps {
  title: string;
  onTitleChange: (title: string) => void;
  creationMode: 'standard' | 'advanced';
  onCreationModeChange: (mode: 'standard' | 'advanced') => void;
  language: string;
  onLanguageChange: (lang: string) => void;
  aspectRatio: string;
  onAspectRatioChange: (ratio: string) => void;
  targetDuration: number;
  onTargetDurationChange: (duration: number) => void;
  selectedModel: string;
  onModelChange: (model: string) => void;
  visualStyle: string;
  onVisualStyleChange: (style: string) => void;
  customStyleDesc: string;
  onCustomStyleDescChange: (desc: string) => void;
  onGenerate: () => void;
  isGenerating: boolean;
}

export function ScriptConfigPanel({
  title,
  onTitleChange,
  creationMode,
  onCreationModeChange,
  language,
  onLanguageChange,
  aspectRatio,
  onAspectRatioChange,
  targetDuration,
  onTargetDurationChange,
  selectedModel,
  onModelChange,
  visualStyle,
  onVisualStyleChange,
  customStyleDesc,
  onCustomStyleDescChange,
  onGenerate,
  isGenerating,
}: ScriptConfigPanelProps) {
  const [customDuration, setCustomDuration] = useState('');
  const isCustomDuration = !DURATIONS.some((d) => d.id === targetDuration);

  return (
    <section className="flex w-[380px] shrink-0 flex-col overflow-y-auto border-r border-border bg-card">
      <div className="space-y-6 p-5">
        {/* Title */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
            集标题
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="w-full border-none bg-transparent p-0 font-['Space_Grotesk'] text-xl font-bold text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:ring-0"
            placeholder="输入集标题..."
          />
          <div className="h-0.5 w-10 bg-accent" />
        </div>

        {/* Creation Mode — dual cards */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            创作模式
          </h3>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onCreationModeChange('standard')}
              className={cn(
                'group relative flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all',
                creationMode === 'standard'
                  ? 'border-accent bg-accent/5 shadow-sm shadow-accent/10'
                  : 'border-border bg-muted/20 hover:border-border/80 hover:bg-muted/40',
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                  creationMode === 'standard'
                    ? 'bg-accent/15 text-accent'
                    : 'bg-muted/50 text-muted-foreground group-hover:text-foreground',
                )}
              >
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <p className={cn(
                  'text-xs font-bold',
                  creationMode === 'standard' ? 'text-foreground' : 'text-muted-foreground',
                )}>
                  标准模式
                </p>
                <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                  小说 → 分镜
                </p>
              </div>
              {creationMode === 'standard' && (
                <div className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-accent shadow-sm shadow-accent/30" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onCreationModeChange('advanced')}
              className={cn(
                'group relative flex flex-col items-center gap-2 rounded-xl border p-4 text-center transition-all',
                creationMode === 'advanced'
                  ? 'border-accent bg-accent/5 shadow-sm shadow-accent/10'
                  : 'border-border bg-muted/20 hover:border-border/80 hover:bg-muted/40',
              )}
            >
              <div
                className={cn(
                  'flex h-9 w-9 items-center justify-center rounded-lg transition-colors',
                  creationMode === 'advanced'
                    ? 'bg-accent/15 text-accent'
                    : 'bg-muted/50 text-muted-foreground group-hover:text-foreground',
                )}
              >
                <Layers className="h-4 w-4" />
              </div>
              <div>
                <p className={cn(
                  'text-xs font-bold',
                  creationMode === 'advanced' ? 'text-foreground' : 'text-muted-foreground',
                )}>
                  高级模式
                </p>
                <p className="mt-0.5 text-[10px] leading-tight text-muted-foreground">
                  分镜 → 分镜
                </p>
              </div>
              {creationMode === 'advanced' && (
                <div className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full bg-accent shadow-sm shadow-accent/30" />
              )}
            </button>
          </div>
        </div>

        {/* Language & Aspect Ratio — compact row */}
        <div className="grid grid-cols-2 gap-3">
          <Select
            label="输出语言"
            value={language}
            onValueChange={onLanguageChange}
            options={LANGUAGES.map((l) => ({ value: l.id, label: l.label }))}
          />
          <div className="space-y-1.5">
            <label className="block text-sm font-medium text-foreground">画面比例</label>
            <div className="grid grid-cols-2 gap-1.5">
              {ASPECT_RATIOS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  className={cn(
                    'rounded-lg border py-1.5 text-[11px] font-bold transition-all',
                    aspectRatio === r.id
                      ? 'border-accent/50 bg-accent/10 text-foreground'
                      : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground',
                  )}
                  onClick={() => onAspectRatioChange(r.id)}
                >
                  {r.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Target Duration — chips */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            目标时长
          </h3>
          <div className="flex flex-wrap gap-1.5">
            {DURATIONS.map((d) => (
              <button
                key={d.id}
                type="button"
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all',
                  targetDuration === d.id
                    ? 'border-accent/50 bg-accent/10 text-foreground'
                    : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground',
                )}
                onClick={() => onTargetDurationChange(d.id)}
              >
                {d.label}
              </button>
            ))}
            <button
              type="button"
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-[11px] font-bold transition-all',
                isCustomDuration
                  ? 'border-accent/50 bg-accent/10 text-foreground'
                  : 'border-border bg-muted/30 text-muted-foreground hover:text-foreground',
              )}
              onClick={() => {
                const val = parseInt(customDuration) || 90;
                onTargetDurationChange(val);
              }}
            >
              自定义
            </button>
            {isCustomDuration && (
              <input
                type="number"
                min={10}
                max={600}
                value={customDuration || targetDuration}
                onChange={(e) => {
                  setCustomDuration(e.target.value);
                  const val = parseInt(e.target.value);
                  if (val >= 10 && val <= 600) onTargetDurationChange(val);
                }}
                className="w-16 rounded-full border border-accent/40 bg-accent/5 px-2.5 py-1.5 text-[11px] font-bold text-foreground focus:outline-none"
                placeholder="秒"
              />
            )}
          </div>
        </div>

        {/* Model Selection */}
        <Select
          label="分镜生成模型"
          value={selectedModel}
          onValueChange={onModelChange}
          options={[
            { value: 'claude-3.5-sonnet', label: 'Claude 3.5 Sonnet' },
            { value: 'gpt-4o', label: 'GPT-4o' },
            { value: 'deepseek-v3', label: 'DeepSeek V3' },
          ]}
          placeholder="选择模型"
        />

        {/* Visual Style — compact grid */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            视觉风格
          </h3>
          <div className="grid grid-cols-3 gap-1.5">
            {VISUAL_STYLE_PRESETS.map((style) => (
              <button
                key={style.id}
                type="button"
                className={cn(
                  'rounded-lg border px-2 py-2 text-[11px] font-bold transition-all',
                  visualStyle === style.id
                    ? 'border-accent bg-accent/10 text-foreground shadow-sm shadow-accent/10'
                    : 'border-border bg-muted/20 text-muted-foreground hover:border-border/80 hover:text-foreground',
                )}
                onClick={() => onVisualStyleChange(style.id)}
              >
                {style.label}
              </button>
            ))}
          </div>

          {/* Custom style */}
          <textarea
            value={customStyleDesc}
            onChange={(e) => onCustomStyleDescChange(e.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-xs text-foreground placeholder:text-muted-foreground focus:border-accent focus:outline-none focus:ring-1 focus:ring-accent"
            placeholder="自定义风格描述（可选）..."
          />

          {/* Upload reference */}
          <button
            type="button"
            className="group flex w-full items-center justify-center gap-2 rounded-lg border-2 border-dashed border-border py-3.5 transition-all hover:border-accent/40 hover:bg-muted/30"
          >
            <Upload className="h-4 w-4 text-muted-foreground group-hover:text-accent" />
            <span className="text-[11px] font-bold text-muted-foreground group-hover:text-foreground">
              上传参考图
            </span>
          </button>
        </div>

        {/* Generate Button */}
        <Button
          onClick={onGenerate}
          loading={isGenerating}
          disabled={isGenerating}
          className="w-full bg-gradient-to-r from-accent to-[#6200EE] py-5 text-sm font-bold uppercase tracking-widest text-white shadow-lg shadow-accent/20 transition-all hover:scale-[1.01] active:scale-95"
          size="lg"
        >
          {isGenerating ? '正在生成分镜...' : '🚀 生成分镜剧本'}
        </Button>
      </div>
    </section>
  );
}
