'use client';

import { useRef } from 'react';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import type { Asset, AssetVersion } from '@ai-comic/shared';
import {
  X,
  RefreshCw,
  Upload,
  CheckCircle,
  ChevronLeft,
  Image as ImageIcon,
} from 'lucide-react';

interface AssetDetailPanelProps {
  asset: Asset | null;
  versions: AssetVersion[];
  onClose: () => void;
  onNameChange: (id: string, name: string) => void;
  onDescChange: (id: string, desc: string) => void;
  onPromptChange: (id: string, prompt: string) => void;
  onGenerate: (id: string) => void;
  onUploadFile: (id: string, file: File) => void;
  onConfirm: (id: string) => void;
  onSelectVersion: (id: string, versionId: string) => void;
  isGenerating: boolean;
}

export function AssetDetailPanel({
  asset,
  versions,
  onClose,
  onNameChange,
  onDescChange,
  onPromptChange,
  onGenerate,
  onUploadFile,
  onConfirm,
  onSelectVersion,
  isGenerating,
}: AssetDetailPanelProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!asset) return null;

  const isConfirmed = asset.status === 'confirmed';

  return (
    <div className="flex h-full w-[480px] shrink-0 flex-col border-l border-border bg-card">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border px-5 py-3">
        <div className="flex items-center gap-2">
          <button
            onClick={onClose}
            className="rounded-md p-1 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h3 className="font-['Space_Grotesk'] text-sm font-bold text-foreground">
            资产详情
          </h3>
        </div>
        <button
          onClick={onClose}
          className="rounded-md p-1 text-muted-foreground transition-colors hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 space-y-6">
        {/* Main Image */}
        <div className="aspect-square rounded-xl bg-muted/30 overflow-hidden">
          {asset.currentImageUrl ? (
            <img
              src={asset.currentImageUrl}
              alt={asset.name}
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <ImageIcon className="h-12 w-12 text-muted-foreground/30" />
            </div>
          )}
        </div>

        {/* Image Versions */}
        {versions.length > 0 && (
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              历史版本
            </h4>
            <div className="flex gap-2 overflow-x-auto pb-2">
              {versions.map((v) => (
                <button
                  key={v.id}
                  onClick={() => onSelectVersion(asset.id, v.id)}
                  className={cn(
                    'h-16 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all',
                    v.isSelected
                      ? 'border-accent ring-1 ring-accent/30'
                      : 'border-border opacity-60 hover:opacity-100',
                  )}
                >
                  <img src={v.imageUrl} alt={`v${v.version}`} className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Name */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">名称</label>
          <input
            type="text"
            value={asset.name}
            onChange={(e) => onNameChange(asset.id, e.target.value)}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        {/* Description */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">描述</label>
          <textarea
            value={asset.description || ''}
            onChange={(e) => onDescChange(asset.id, e.target.value)}
            rows={3}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
          />
        </div>

        {/* Image Prompt */}
        <div className="space-y-1.5">
          <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">生图提示词</label>
          <textarea
            value={asset.imagePrompt || ''}
            onChange={(e) => onPromptChange(asset.id, e.target.value)}
            rows={4}
            className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm font-mono text-foreground focus:border-accent focus:outline-none"
            placeholder="a detailed character design..."
          />
        </div>

        {/* Upload Reference */}
        <div>
          <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
            参考图
          </h4>
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border py-6 transition-all hover:border-accent/40 hover:bg-muted/50"
          >
            <Upload className="h-5 w-5 text-muted-foreground" />
            <span className="text-xs font-medium text-muted-foreground">拖拽或点击上传参考图</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUploadFile(asset.id, file);
            }}
          />
        </div>

        {/* 造型九宫格 placeholder for characters */}
        {asset.type === 'character' && (
          <div>
            <h4 className="mb-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              造型九宫格
            </h4>
            <div className="grid grid-cols-3 gap-1.5">
              {Array.from({ length: 9 }).map((_, i) => (
                <div
                  key={i}
                  className="aspect-square rounded-lg border border-border bg-muted/30 flex items-center justify-center"
                >
                  <ImageIcon className="h-4 w-4 text-muted-foreground/30" />
                </div>
              ))}
            </div>
            <Button variant="outline" size="sm" className="mt-2 w-full text-xs">
              生成九宫格
            </Button>
          </div>
        )}
      </div>

      {/* Footer Actions */}
      <div className="flex gap-2 border-t border-border p-4">
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => onGenerate(asset.id)}
          loading={isGenerating}
        >
          <RefreshCw className="h-4 w-4" />
          {isGenerating ? '生成中...' : '重新生成'}
        </Button>
        <Button
          variant="secondary"
          className="flex-1"
          onClick={() => fileInputRef.current?.click()}
        >
          <Upload className="h-4 w-4" />
          手动上传
        </Button>
        {!isConfirmed && (
          <Button
            className="flex-1"
            onClick={() => onConfirm(asset.id)}
          >
            <CheckCircle className="h-4 w-4" />
            确认
          </Button>
        )}
      </div>
    </div>
  );
}
