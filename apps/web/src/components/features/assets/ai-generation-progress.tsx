'use client';

import { cn } from '@/lib/cn';
import type { TaskProgress } from '@/hooks/use-websocket';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

interface AiGenerationProgressProps {
  taskProgress: TaskProgress | null;
  className?: string;
}

export function AiGenerationProgress({ taskProgress, className }: AiGenerationProgressProps) {
  if (!taskProgress) return null;

  const { status, progress } = taskProgress;

  return (
    <div className={cn('rounded-lg border border-border bg-muted/30 p-3', className)}>
      <div className="mb-2 flex items-center gap-2">
        {status === 'processing' && <Loader2 className="h-3.5 w-3.5 animate-spin text-accent" />}
        {status === 'completed' && <CheckCircle className="h-3.5 w-3.5 text-green-400" />}
        {status === 'failed' && <XCircle className="h-3.5 w-3.5 text-destructive" />}
        <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
          {status === 'processing' ? '生成中...' :
           status === 'completed' ? '生成完成' :
           status === 'failed' ? '生成失败' : '排队中'}
        </span>
        <span className="ml-auto text-xs font-bold text-accent">{progress}%</span>
      </div>
      <div className="h-1.5 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all duration-500',
            status === 'failed' ? 'bg-destructive' :
            status === 'completed' ? 'bg-green-500' : 'bg-accent',
          )}
          style={{ width: `${progress}%` }}
        />
      </div>
      {taskProgress.error && (
        <p className="mt-1.5 text-xs text-destructive">{taskProgress.error}</p>
      )}
    </div>
  );
}
