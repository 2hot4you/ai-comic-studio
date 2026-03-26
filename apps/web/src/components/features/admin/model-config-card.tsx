'use client';

import {
  Zap,
  Star,
  MoreHorizontal,
  Pencil,
  Trash2,
  Power,
  PowerOff,
} from 'lucide-react';
import { cn } from '@/lib/cn';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import type { AIModel } from '@/services/admin';

interface ModelConfigCardProps {
  model: AIModel;
  onEdit: (model: AIModel) => void;
  onDelete: (model: AIModel) => void;
  onTest: (model: AIModel) => void;
  onSetDefault: (model: AIModel) => void;
  onToggle: (model: AIModel) => void;
  testingId: string | null;
  testResult: { id: string; success: boolean; latency: number; error?: string } | null;
}

export function ModelConfigCard({
  model,
  onEdit,
  onDelete,
  onTest,
  onSetDefault,
  onToggle,
  testingId,
  testResult,
}: ModelConfigCardProps) {
  const isTesting = testingId === model.id;
  const result = testResult?.id === model.id ? testResult : null;

  const statusColor = {
    online: 'bg-green-500',
    offline: 'bg-red-500',
    untested: 'bg-yellow-500',
  }[model.status];

  // Mask API key
  const maskedKey = model.apiKey
    ? `${model.apiKey.slice(0, 6)}${'•'.repeat(8)}`
    : '未设置';

  return (
    <div
      className={cn(
        'rounded-xl border border-border bg-card p-4 transition-colors',
        !model.isEnabled && 'opacity-50',
      )}
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-3">
          <div className={cn('h-2.5 w-2.5 rounded-full', statusColor)} />
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-foreground">{model.name}</h3>
              {model.isDefault && (
                <Badge variant="default" className="gap-1">
                  <Star className="h-3 w-3" />
                  默认
                </Badge>
              )}
              {!model.isEnabled && (
                <Badge variant="secondary">已禁用</Badge>
              )}
            </div>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Provider: {model.provider}
            </p>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger>
            <Button variant="ghost" size="icon" className="h-8 w-8">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent>
            <DropdownMenuItem onClick={() => onEdit(model)}>
              <Pencil className="h-4 w-4" />
              编辑
            </DropdownMenuItem>
            {!model.isDefault && (
              <DropdownMenuItem onClick={() => onSetDefault(model)}>
                <Star className="h-4 w-4" />
                设为默认
              </DropdownMenuItem>
            )}
            <DropdownMenuItem onClick={() => onToggle(model)}>
              {model.isEnabled ? (
                <>
                  <PowerOff className="h-4 w-4" />
                  禁用
                </>
              ) : (
                <>
                  <Power className="h-4 w-4" />
                  启用
                </>
              )}
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem destructive onClick={() => onDelete(model)}>
              <Trash2 className="h-4 w-4" />
              删除
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <div className="mt-3 space-y-1.5 rounded-lg bg-surface-high px-3 py-2 text-xs text-muted-foreground">
        <div className="flex justify-between">
          <span>Endpoint</span>
          <span className="max-w-[280px] truncate text-foreground">{model.endpoint}</span>
        </div>
        <div className="flex justify-between">
          <span>API Key</span>
          <span className="font-mono text-foreground">{maskedKey}</span>
        </div>
        {model.modelId && (
          <div className="flex justify-between">
            <span>Model ID</span>
            <span className="text-foreground">{model.modelId}</span>
          </div>
        )}
        {model.latency !== null && (
          <div className="flex justify-between">
            <span>延迟</span>
            <span className="text-foreground">{model.latency}ms</span>
          </div>
        )}
      </div>

      {/* Test connection */}
      <div className="mt-3 flex items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onTest(model)}
          loading={isTesting}
          leftIcon={<Zap className="h-3.5 w-3.5" />}
        >
          测试连接
        </Button>
        {result && (
          <span
            className={cn(
              'text-xs',
              result.success ? 'text-green-400' : 'text-red-400',
            )}
          >
            {result.success
              ? `✅ 连接成功 (${result.latency}ms)`
              : `❌ ${result.error || '连接失败'}`}
          </span>
        )}
      </div>
    </div>
  );
}
