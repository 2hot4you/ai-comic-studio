import { Badge, type BadgeVariant } from '@/components/ui/badge';

export type StatusType =
  | 'draft'
  | 'generating'
  | 'completed'
  | 'published'
  | 'failed'
  | 'archived'
  | 'pending'
  | 'processing';

interface StatusConfig {
  label: string;
  variant: BadgeVariant;
}

const STATUS_MAP: Record<StatusType, StatusConfig> = {
  draft: { label: '草稿', variant: 'secondary' },
  generating: { label: '生成中', variant: 'warning' },
  completed: { label: '已完成', variant: 'success' },
  published: { label: '已发布', variant: 'default' },
  failed: { label: '失败', variant: 'destructive' },
  archived: { label: '已归档', variant: 'outline' },
  pending: { label: '等待中', variant: 'secondary' },
  processing: { label: '处理中', variant: 'warning' },
};

export interface StatusBadgeProps {
  status: StatusType;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const config = STATUS_MAP[status] ?? { label: status, variant: 'secondary' as const };

  return (
    <Badge variant={config.variant} className={className}>
      {(status === 'generating' || status === 'processing') && (
        <span className="mr-1 inline-block h-1.5 w-1.5 animate-pulse rounded-full bg-current" />
      )}
      {config.label}
    </Badge>
  );
}
