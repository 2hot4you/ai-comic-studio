'use client';

import { useState } from 'react';
import { cn } from '@/lib/cn';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import type { ExportConfig } from '@/services/compose';
import { Rocket, Download, FileText } from 'lucide-react';

interface ExportPanelProps {
  onExport: (config: ExportConfig) => void;
  onExportSequence: () => void;
  onExportSubtitles: (format: 'srt' | 'ass') => void;
  isExporting: boolean;
  isExportingSequence: boolean;
  exportProgress: number;
  className?: string;
}

const FORMATS = [
  { value: 'mp4', label: 'MP4' },
  { value: 'webm', label: 'WebM' },
];

const RESOLUTIONS = [
  { value: '720p', label: '720p (HD)' },
  { value: '1080p', label: '1080p (Full HD)' },
  { value: '2k', label: '2K (QHD)' },
  { value: '4k', label: '4K (UHD)' },
];

const FPS_OPTIONS = [
  { value: '24', label: '24 fps' },
  { value: '30', label: '30 fps' },
  { value: '60', label: '60 fps' },
];

const CODECS = [
  { value: 'h264', label: 'H.264' },
  { value: 'h265', label: 'H.265 (HEVC)' },
];

export function ExportPanel({
  onExport,
  onExportSequence,
  onExportSubtitles,
  isExporting,
  isExportingSequence,
  exportProgress,
  className,
}: ExportPanelProps) {
  const [format, setFormat] = useState<'mp4' | 'webm'>('mp4');
  const [resolution, setResolution] = useState<'720p' | '1080p' | '2k' | '4k'>('1080p');
  const [fps, setFps] = useState<24 | 30 | 60>(30);
  const [codec, setCodec] = useState<'h264' | 'h265'>('h264');

  const handleExport = () => {
    onExport({ format, resolution, fps, codec, watermark: null });
  };

  return (
    <div className={cn('space-y-5 rounded-xl border border-border bg-card p-5', className)}>
      <h3 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
        导出
      </h3>

      <Select label="格式" value={format} onValueChange={(v) => setFormat(v as typeof format)} options={FORMATS} />
      <Select label="分辨率" value={resolution} onValueChange={(v) => setResolution(v as typeof resolution)} options={RESOLUTIONS} />
      <Select label="帧率" value={String(fps)} onValueChange={(v) => setFps(parseInt(v) as typeof fps)} options={FPS_OPTIONS} />
      <Select label="编码" value={codec} onValueChange={(v) => setCodec(v as typeof codec)} options={CODECS} />

      {/* Export Progress */}
      {isExporting && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase text-muted-foreground">导出进度</span>
            <span className="text-xs font-bold text-accent">{exportProgress}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className="h-full rounded-full bg-accent transition-all duration-300"
              style={{ width: `${exportProgress}%` }}
            />
          </div>
        </div>
      )}

      <div className="space-y-2.5 pt-2">
        <Button
          className="w-full bg-accent py-4 font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-white shadow-lg shadow-accent/30"
          size="lg"
          onClick={handleExport}
          loading={isExporting}
        >
          <Rocket className="h-4 w-4" />
          合成并导出
        </Button>

        <Button
          variant="outline"
          className="w-full text-xs"
          size="sm"
          onClick={onExportSequence}
          loading={isExportingSequence}
        >
          <Download className="h-4 w-4" />
          仅导出分镜序列
        </Button>

        <div className="flex gap-2">
          <Button
            variant="ghost"
            className="flex-1 text-xs"
            size="sm"
            onClick={() => onExportSubtitles('srt')}
          >
            <FileText className="h-3.5 w-3.5" />
            导出 SRT
          </Button>
          <Button
            variant="ghost"
            className="flex-1 text-xs"
            size="sm"
            onClick={() => onExportSubtitles('ass')}
          >
            <FileText className="h-3.5 w-3.5" />
            导出 ASS
          </Button>
        </div>
      </div>
    </div>
  );
}
