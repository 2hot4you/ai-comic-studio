'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select } from '@/components/ui/select';
import type { StoryboardWithAssets } from '@/services/storyboards';
import type { Asset } from '@ai-comic/shared';
import { CAMERA_MOVEMENTS } from '@/lib/constants';
import {
  Play,
  Maximize2,
  Video,
  Mic2,
  Image as ImageIcon,
  User,
  MapPin,
  Package,
  Plus,
} from 'lucide-react';

interface StoryboardDetailProps {
  storyboard: StoryboardWithAssets;
  episodeAssets: Asset[];
  onSceneDescChange: (id: string, desc: string) => void;
  onCameraChange: (id: string, camera: string) => void;
  onDialogueChange: (id: string, dialogue: { speaker: string; text: string }[]) => void;
  onActionChange: (id: string, action: string) => void;
  onDurationChange: (id: string, duration: number) => void;
  onGenerateVideo: (id: string) => void;
  onGenerateVoiceover: (id: string) => void;
  isGeneratingVideo: boolean;
  isGeneratingVoiceover: boolean;
}

export function StoryboardDetail({
  storyboard,
  episodeAssets: _episodeAssets,
  onSceneDescChange,
  onCameraChange,
  onDialogueChange,
  onActionChange,
  onDurationChange,
  onGenerateVideo,
  onGenerateVoiceover,
  isGeneratingVideo,
  isGeneratingVoiceover,
}: StoryboardDetailProps) {
  const [motionIntensity, setMotionIntensity] = useState(6);
  const [ttsModel, setTtsModel] = useState('elevenlabs');
  const [voiceId, setVoiceId] = useState('');

  // Assets associated with this storyboard
  const associatedAssets = storyboard.assets?.map((a) => a.asset) || [];
  const characters = associatedAssets.filter((a) => a.type === 'character');
  const sceneAssets = associatedAssets.filter((a) => a.type === 'scene');
  const propAssets = associatedAssets.filter((a) => a.type === 'prop');

  // Dialogue as editable text
  const dialogueText = storyboard.dialogue
    ?.map((d) => `${d.speaker}: ${d.text}`)
    .join('\n') || '';

  const handleDialogueTextChange = (text: string) => {
    const lines = text.split('\n').filter(Boolean);
    const dialogue = lines.map((line) => {
      const colonIdx = line.indexOf(':');
      if (colonIdx > 0) {
        return { speaker: line.slice(0, colonIdx).trim(), text: line.slice(colonIdx + 1).trim() };
      }
      return { speaker: '旁白', text: line.trim() };
    });
    onDialogueChange(storyboard.id, dialogue);
  };

  return (
    <div className="grid grid-cols-10 gap-8">
      {/* LEFT: Preview + Metadata */}
      <div className="col-span-6 space-y-6">
        {/* Video/Image Preview */}
        <div className="group relative">
          <div className="aspect-video overflow-hidden rounded-xl border border-accent/10 bg-background shadow-2xl">
            {storyboard.videoUrl ? (
              <video
                src={storyboard.videoUrl}
                className="h-full w-full object-cover"
                controls
              />
            ) : storyboard.videoThumbnailUrl ? (
              <img
                src={storyboard.videoThumbnailUrl}
                alt={`Shot ${storyboard.sortOrder}`}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center">
                <ImageIcon className="h-12 w-12 text-muted-foreground/20" />
              </div>
            )}

            {/* Controls Overlay */}
            <div className="absolute right-3 top-3 flex gap-2 opacity-0 transition-opacity group-hover:opacity-100">
              <button className="rounded-lg bg-black/60 p-2 text-white backdrop-blur-md transition-colors hover:bg-black/80">
                <Maximize2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Shot Metadata */}
        <div className="flex items-center gap-5">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              当前分镜
            </span>
            <p className="font-['Space_Grotesk'] text-2xl font-bold text-foreground">
              分镜 {storyboard.sortOrder}
            </p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              运镜方式
            </span>
            <p className="text-sm font-medium text-foreground">
              {CAMERA_MOVEMENTS.find((c) => c.id === storyboard.cameraMovement)?.label || storyboard.cameraMovement || '未设置'}
            </p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              时长
            </span>
            <p className="text-sm font-medium text-foreground">{storyboard.duration}s</p>
          </div>
          <div className="h-10 w-px bg-border" />
          <div>
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              状态
            </span>
            <Badge
              variant={
                storyboard.status === 'generated' || storyboard.status === 'composed'
                  ? 'success'
                  : storyboard.status === 'generating'
                    ? 'default'
                    : 'secondary'
              }
            >
              {storyboard.status === 'generated' ? '已生成' :
               storyboard.status === 'composed' ? '已合成' :
               storyboard.status === 'generating' ? '生成中' :
               storyboard.status === 'pending' ? '待生成' : '草稿'}
            </Badge>
          </div>
        </div>

        {/* Scene Description & Dialogue */}
        <div className="space-y-5 rounded-xl border border-border bg-card p-6">
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-accent">
              画面描述
            </label>
            <textarea
              value={storyboard.sceneDescription || ''}
              onChange={(e) => onSceneDescChange(storyboard.id, e.target.value)}
              rows={3}
              className="mt-2 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              placeholder="描述画面内容..."
            />
          </div>
          <div>
            <label className="text-[10px] font-bold uppercase tracking-widest text-accent">
              动作描述
            </label>
            <textarea
              value={storyboard.actionDescription || ''}
              onChange={(e) => onActionChange(storyboard.id, e.target.value)}
              rows={2}
              className="mt-2 w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              placeholder="描述角色动作..."
            />
          </div>
          <div className="border-t border-border pt-4">
            <label className="text-[10px] font-bold uppercase tracking-widest text-[#ffb1c1]">
              台词
            </label>
            <textarea
              value={dialogueText}
              onChange={(e) => handleDialogueTextChange(e.target.value)}
              rows={3}
              className="mt-2 w-full rounded-lg border border-border bg-input px-3 py-2 font-['Space_Grotesk'] text-sm italic text-foreground focus:border-accent focus:outline-none"
              placeholder="角色名: 台词内容&#10;角色名: 台词内容"
            />
          </div>
        </div>
      </div>

      {/* RIGHT: Config Panels */}
      <div className="col-span-4 space-y-5">
        {/* Associated Assets */}
        <div className="rounded-xl border border-border bg-card p-5">
          <h3 className="mb-3 font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
            关联资产
          </h3>
          <div className="flex flex-wrap gap-2">
            {characters.map((a) => (
              <div key={a.id} className="flex items-center gap-1.5 rounded-full border border-accent/30 bg-accent/10 px-3 py-1">
                <User className="h-3 w-3 text-accent" />
                <span className="text-xs font-bold text-accent">{a.name}</span>
              </div>
            ))}
            {sceneAssets.map((a) => (
              <div key={a.id} className="flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1">
                <MapPin className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-bold text-muted-foreground">{a.name}</span>
              </div>
            ))}
            {propAssets.map((a) => (
              <div key={a.id} className="flex items-center gap-1.5 rounded-full border border-border bg-muted px-3 py-1">
                <Package className="h-3 w-3 text-muted-foreground" />
                <span className="text-xs font-bold text-muted-foreground">{a.name}</span>
              </div>
            ))}
            <button className="flex h-7 w-7 items-center justify-center rounded-full border border-dashed border-border transition-colors hover:bg-muted">
              <Plus className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Video Generation Config */}
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h3 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
            视频生成配置
          </h3>
          <Select
            label="视频模型"
            value={storyboard.videoModelId || 'kling-v2'}
            onValueChange={() => {}}
            options={[
              { value: 'kling-v2', label: 'Kling v2 (高保真)' },
              { value: 'runway-gen3', label: 'Runway Gen-3 Alpha' },
              { value: 'luma', label: 'Luma Dream Machine' },
            ]}
          />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
                画面比例
              </label>
              <div className="flex gap-1.5">
                <button className="flex-1 rounded-lg bg-accent py-2 text-xs font-bold text-white">
                  16:9
                </button>
                <button className="flex-1 rounded-lg border border-border bg-muted py-2 text-xs font-bold text-muted-foreground">
                  9:16
                </button>
              </div>
            </div>
            <div>
              <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
                时长
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="range"
                  min={2}
                  max={8}
                  step={0.5}
                  value={storyboard.duration}
                  onChange={(e) => onDurationChange(storyboard.id, parseFloat(e.target.value))}
                  className="h-1.5 w-full accent-accent"
                />
                <span className="w-8 text-xs font-bold text-foreground">{storyboard.duration}s</span>
              </div>
            </div>
          </div>
          <div>
            <label className="mb-1.5 block text-[10px] font-bold uppercase text-muted-foreground">
              运动强度
            </label>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-muted-foreground">低</span>
              <input
                type="range"
                min={1}
                max={10}
                value={motionIntensity}
                onChange={(e) => setMotionIntensity(parseInt(e.target.value))}
                className="h-1.5 w-full accent-accent"
              />
              <span className="text-[10px] font-bold text-muted-foreground">高</span>
            </div>
          </div>

          <Select
            label="运镜方式"
            value={storyboard.cameraMovement || 'static'}
            onValueChange={(v) => onCameraChange(storyboard.id, v)}
            options={CAMERA_MOVEMENTS.map((c) => ({ value: c.id, label: c.label }))}
          />
        </div>

        {/* Voice & Dubbing Config */}
        <div className="space-y-4 rounded-xl border border-border bg-card p-5">
          <h3 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
            配音设置
          </h3>
          <Select
            label="TTS 模型"
            value={ttsModel}
            onValueChange={setTtsModel}
            options={[
              { value: 'elevenlabs', label: 'ElevenLabs v2.5' },
              { value: 'openai', label: 'OpenAI Voice Engine' },
              { value: 'fishaudio', label: 'Fish Audio' },
            ]}
          />
          <div className="flex items-end gap-2">
            <div className="flex-1">
              <Select
                label="角色音色"
                value={voiceId}
                onValueChange={setVoiceId}
                options={[
                  { value: 'narrator', label: '旁白 - 标准' },
                  ...characters.map((c) => ({
                    value: c.id,
                    label: `${c.name} - 角色音色`,
                  })),
                ]}
                placeholder="选择音色"
              />
            </div>
            <button className="flex h-10 w-10 items-center justify-center rounded-lg border border-border bg-muted text-accent transition-colors hover:bg-accent/10">
              <Play className="h-4 w-4" />
            </button>
          </div>

          {storyboard.voiceoverUrl && (
            <div className="rounded-lg border border-border bg-muted/50 p-3">
              <audio src={storyboard.voiceoverUrl} controls className="w-full" />
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-2.5 pt-2">
          <Button
            onClick={() => onGenerateVideo(storyboard.id)}
            loading={isGeneratingVideo}
            className="w-full bg-accent py-4 font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-accent/30"
            size="lg"
          >
            <Video className="h-4 w-4" />
            生成当前分镜视频
          </Button>
          <Button
            onClick={() => onGenerateVoiceover(storyboard.id)}
            loading={isGeneratingVoiceover}
            variant="outline"
            className="w-full py-4 text-xs font-bold uppercase tracking-widest"
            size="lg"
          >
            <Mic2 className="h-4 w-4" />
            生成配音
          </Button>
        </div>
      </div>
    </div>
  );
}
