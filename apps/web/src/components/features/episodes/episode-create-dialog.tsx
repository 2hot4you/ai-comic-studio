'use client';

import { useState } from 'react';
import { useCreateEpisode } from '@/hooks/use-seasons';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface EpisodeCreateDialogProps {
  seasonId: string;
  projectId: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function EpisodeCreateDialog({
  seasonId,
  projectId,
  open,
  onOpenChange,
}: EpisodeCreateDialogProps) {
  const createEpisode = useCreateEpisode();
  const [title, setTitle] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    await createEpisode.mutateAsync({
      seasonId,
      projectId,
      dto: { title: title.trim() },
    });

    onOpenChange(false);
    setTitle('');
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (!isOpen) {
      setTitle('');
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>添加集</DialogTitle>
          <DialogDescription>为当前季添加一集新内容。</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              集标题 <span className="text-destructive">*</span>
            </label>
            <Input
              placeholder="输入集标题"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={100}
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => handleOpenChange(false)}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={!title.trim() || createEpisode.isPending}
              className="bg-gradient-to-r from-accent to-primary text-primary-foreground"
            >
              {createEpisode.isPending ? '添加中...' : '确认'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
