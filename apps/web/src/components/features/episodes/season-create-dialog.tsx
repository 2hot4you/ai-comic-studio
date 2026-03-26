'use client';

import { useState } from 'react';
import { useCreateSeason } from '@/hooks/use-seasons';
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

interface SeasonCreateDialogProps {
  projectId: string;
  nextSeasonNumber: number;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function SeasonCreateDialog({
  projectId,
  nextSeasonNumber,
  open,
  onOpenChange,
}: SeasonCreateDialogProps) {
  const createSeason = useCreateSeason();
  const defaultName = `第${numberToChinese(nextSeasonNumber)}季`;
  const [name, setName] = useState(defaultName);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    await createSeason.mutateAsync({
      projectId,
      dto: { name: name.trim() },
    });

    onOpenChange(false);
    setName(`第${numberToChinese(nextSeasonNumber + 1)}季`);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setName(defaultName);
    }
    onOpenChange(isOpen);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="sm:max-w-sm">
        <DialogHeader>
          <DialogTitle>新建季</DialogTitle>
          <DialogDescription>为项目添加一个新的季。</DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">
              季名称
            </label>
            <Input
              placeholder="输入季名称"
              value={name}
              onChange={(e) => setName(e.target.value)}
              maxLength={30}
              autoFocus
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              取消
            </Button>
            <Button
              type="submit"
              disabled={!name.trim() || createSeason.isPending}
              className="bg-gradient-to-r from-accent to-primary text-primary-foreground"
            >
              {createSeason.isPending ? '创建中...' : '确认'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function numberToChinese(n: number): string {
  const chars = [
    '零',
    '一',
    '二',
    '三',
    '四',
    '五',
    '六',
    '七',
    '八',
    '九',
    '十',
  ];
  if (n <= 10) return chars[n] ?? '零';
  if (n < 20) return `十${chars[n - 10] ?? ''}`;
  const tens = Math.floor(n / 10);
  const ones = n % 10;
  return `${chars[tens] ?? ''}十${ones ? (chars[ones] ?? '') : ''}`;
}
