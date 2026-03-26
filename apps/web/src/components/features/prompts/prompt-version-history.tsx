'use client';

import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { PromptVersion } from '@/services/prompts';
import { Clock, RotateCcw } from 'lucide-react';

interface PromptVersionHistoryProps {
  versions: PromptVersion[];
  currentVersion: number;
  onRestore: (versionId: string) => void;
  isRestoring: boolean;
}

export function PromptVersionHistory({ versions, currentVersion, onRestore, isRestoring }: PromptVersionHistoryProps) {
  if (versions.length === 0) {
    return (
      <div className="py-8 text-center text-sm text-muted-foreground">
        暂无版本历史
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <h3 className="font-['Space_Grotesk'] text-xs font-bold uppercase tracking-widest text-muted-foreground">
        版本历史
      </h3>
      <div className="space-y-1.5">
        {versions.map((v) => (
          <div
            key={v.id}
            className={cn(
              'flex items-center justify-between rounded-lg border p-3 transition-colors',
              v.version === currentVersion
                ? 'border-accent/30 bg-accent/5'
                : 'border-border bg-card hover:bg-muted/50',
            )}
          >
            <div className="flex items-center gap-3">
              <Clock className="h-3.5 w-3.5 text-muted-foreground" />
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-foreground">v{v.version}</span>
                  {v.version === currentVersion && (
                    <Badge variant="default" className="text-[9px]">当前</Badge>
                  )}
                </div>
                <span className="text-[10px] text-muted-foreground">
                  {new Date(v.createdAt).toLocaleString('zh-CN', {
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </div>
            </div>
            {v.version !== currentVersion && (
              <Button
                variant="ghost"
                size="sm"
                className="text-xs"
                onClick={() => onRestore(v.id)}
                loading={isRestoring}
              >
                <RotateCcw className="h-3 w-3" />
                回退
              </Button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
