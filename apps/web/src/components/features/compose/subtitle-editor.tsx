'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import type { TimelineClip } from '@/services/compose';

interface SubtitleEditorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  clip: TimelineClip | null;
  onSave: (clipId: string, content: string, startTime: number, endTime: number) => void;
}

export function SubtitleEditor({ open, onOpenChange, clip, onSave }: SubtitleEditorProps) {
  const [content, setContent] = useState('');
  const [startTime, setStartTime] = useState(0);
  const [endTime, setEndTime] = useState(0);

  useEffect(() => {
    if (clip) {
      setContent(clip.content || '');
      setStartTime(clip.startTime / 1000);
      setEndTime(clip.endTime / 1000);
    }
  }, [clip]);

  const handleSave = () => {
    if (clip) {
      onSave(clip.id, content, startTime * 1000, endTime * 1000);
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>编辑字幕</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm font-medium text-foreground">字幕文本</label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              className="w-full rounded-lg border border-border bg-input px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none"
              placeholder="输入字幕文本..."
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="开始时间 (秒)"
              type="number"
              step={0.1}
              value={startTime}
              onChange={(e) => setStartTime(parseFloat(e.target.value) || 0)}
            />
            <Input
              label="结束时间 (秒)"
              type="number"
              step={0.1}
              value={endTime}
              onChange={(e) => setEndTime(parseFloat(e.target.value) || 0)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>取消</Button>
          <Button onClick={handleSave}>保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
