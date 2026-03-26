'use client';

import { XCircle, RotateCcw, ChevronDown, ChevronUp } from 'lucide-react';
import { useState } from 'react';
import type { Task } from '@ai-comic/shared';
import { TaskTypeLabels, TaskStatusLabels } from '@ai-comic/shared';
import { Badge, type BadgeVariant } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { formatDateTime } from '@/lib/format';
import { cn } from '@/lib/cn';

const statusVariants: Record<string, BadgeVariant> = {
  queued: 'secondary',
  running: 'warning',
  completed: 'success',
  failed: 'destructive',
  cancelled: 'outline',
};

interface TaskTableProps {
  tasks: Task[];
  onCancel: (task: Task) => void;
  onRetry: (task: Task) => void;
}

function ProgressBar({ progress }: { progress: number }) {
  return (
    <div className="flex items-center gap-2">
      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
        <div
          className={cn(
            'h-full rounded-full transition-all',
            progress >= 100 ? 'bg-green-500' : 'bg-accent',
          )}
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
      <span className="text-xs text-muted-foreground">{progress}%</span>
    </div>
  );
}

export function TaskTable({ tasks, onCancel, onRetry }: TaskTableProps) {
  const [expandedId, setExpandedId] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-xl border border-border">
      <table className="w-full">
        <thead>
          <tr className="border-b border-border bg-surface-high">
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              任务
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              类型
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              状态
            </th>
            <th className="w-40 px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              进度
            </th>
            <th className="px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-muted-foreground">
              创建时间
            </th>
            <th className="px-4 py-3 text-right text-xs font-medium uppercase tracking-wider text-muted-foreground">
              操作
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-border">
          {tasks.map((task) => {
            const isExpanded = expandedId === task.id;
            return (
              <>
                <tr key={task.id} className="transition-colors hover:bg-muted/30">
                  <td className="px-4 py-3">
                    <span className="font-mono text-sm text-foreground">
                      #{task.id.slice(0, 8)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-foreground">
                      {TaskTypeLabels[task.type] || task.type}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <Badge variant={statusVariants[task.status] || 'secondary'}>
                      {task.status === 'running' && (
                        <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
                      )}
                      {TaskStatusLabels[task.status] || task.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {task.status === 'running' || task.status === 'completed' ? (
                      <ProgressBar progress={task.progress} />
                    ) : (
                      <span className="text-xs text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3">
                    <span className="text-sm text-muted-foreground">
                      {formatDateTime(task.createdAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      {(task.status === 'queued' || task.status === 'running') && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onCancel(task)}
                          className="h-7 text-xs text-muted-foreground hover:text-destructive"
                        >
                          <XCircle className="mr-1 h-3.5 w-3.5" />
                          取消
                        </Button>
                      )}
                      {task.status === 'failed' && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => onRetry(task)}
                          className="h-7 text-xs text-muted-foreground hover:text-primary"
                        >
                          <RotateCcw className="mr-1 h-3.5 w-3.5" />
                          重试
                        </Button>
                      )}
                      {task.errorMessage && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7"
                          onClick={() => setExpandedId(isExpanded ? null : task.id)}
                        >
                          {isExpanded ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                    </div>
                  </td>
                </tr>
                {isExpanded && task.errorMessage && (
                  <tr key={`${task.id}-error`}>
                    <td colSpan={6} className="bg-red-950/10 px-4 py-3">
                      <p className="text-xs text-destructive">
                        <strong>错误信息：</strong>{task.errorMessage}
                      </p>
                    </td>
                  </tr>
                )}
              </>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
