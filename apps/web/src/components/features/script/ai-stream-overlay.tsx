'use client';

import { cn } from '@/lib/cn';
import { Loader2, X, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface AiStreamOverlayProps {
  visible: boolean;
  title: string;
  progress: number;
  message: string;
  streamText: string;
  isComplete: boolean;
  isError: boolean;
  onCancel: () => void;
  onDismiss: () => void;
}

export function AiStreamOverlay({
  visible,
  title,
  progress,
  message,
  streamText,
  isComplete,
  isError,
  onCancel,
  onDismiss,
}: AiStreamOverlayProps) {
  if (!visible) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-xl border border-border bg-card p-6 shadow-2xl">
        {/* Header */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isComplete ? (
              <CheckCircle className="h-5 w-5 text-green-400" />
            ) : isError ? (
              <X className="h-5 w-5 text-destructive" />
            ) : (
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
            )}
            <h3 className="font-['Space_Grotesk'] text-lg font-bold text-foreground">
              {title}
            </h3>
          </div>
          {(isComplete || isError) && (
            <Button variant="ghost" size="sm" onClick={onDismiss}>
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {/* Progress Bar */}
        <div className="mb-4">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground">
              {message}
            </span>
            <span className="text-xs font-bold text-accent">{Math.round(progress)}%</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-muted">
            <div
              className={cn(
                'h-full rounded-full transition-all duration-500',
                isError ? 'bg-destructive' : isComplete ? 'bg-green-500' : 'bg-accent',
              )}
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Stream Content */}
        {streamText && (
          <div className="max-h-64 overflow-y-auto rounded-lg border border-border bg-background p-4">
            <pre className="whitespace-pre-wrap font-mono text-xs text-foreground/80">
              {streamText}
            </pre>
          </div>
        )}

        {/* Actions */}
        <div className="mt-4 flex justify-end gap-2">
          {!isComplete && !isError && (
            <Button variant="outline" size="sm" onClick={onCancel}>
              取消
            </Button>
          )}
          {(isComplete || isError) && (
            <Button size="sm" onClick={onDismiss}>
              {isComplete ? '确定' : '关闭'}
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
