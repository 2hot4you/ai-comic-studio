'use client';

import { useState, useCallback } from 'react';
import { Trash2, RefreshCw } from 'lucide-react';
import type { Task } from '@ai-comic/shared';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import {
  useTasks,
  useTaskStats,
  useCancelTask,
  useRetryTask,
  useClearCompletedTasks,
} from '@/hooks/use-tasks';
import { Select } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/shared/search-input';
import { Pagination } from '@/components/shared/pagination';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { TaskStatsCards, TaskTable } from '@/components/features/tasks';

export default function TasksPage() {
  // Filters
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [search, setSearch] = useState('');

  // Dialog
  const [cancelTask, setCancelTask] = useState<Task | null>(null);
  const [showClear, setShowClear] = useState(false);

  // Queries
  const { data: stats } = useTaskStats();
  const { data: tasksData, isLoading } = useTasks({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    status: (statusFilter || undefined) as any,
    type: (typeFilter || undefined) as any,
    search: search || undefined,
  });

  // Mutations
  const cancelMut = useCancelTask();
  const retryMut = useRetryTask();
  const clearMut = useClearCompletedTasks();

  // Handlers
  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleCancel = useCallback((task: Task) => {
    setCancelTask(task);
  }, []);

  const handleConfirmCancel = useCallback(async () => {
    if (!cancelTask) return;
    await cancelMut.mutateAsync(cancelTask.id);
    setCancelTask(null);
  }, [cancelTask, cancelMut]);

  const handleRetry = useCallback(
    (task: Task) => {
      retryMut.mutate(task.id);
    },
    [retryMut],
  );

  const handleClearCompleted = useCallback(async () => {
    await clearMut.mutateAsync();
    setShowClear(false);
  }, [clearMut]);

  const tasks = tasksData?.data ?? [];
  const total = tasksData?.total ?? 0;
  const hasCompleted = (stats?.completed ?? 0) > 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
      {/* 标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-foreground">
            任务中心
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            查看和管理所有 AI 生成任务的执行状态
          </p>
        </div>
        {hasCompleted && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowClear(true)}
          >
            <Trash2 className="mr-2 h-4 w-4" />
            清空已完成
          </Button>
        )}
      </div>

      {/* 统计卡片 */}
      <TaskStatsCards stats={stats} />

      {/* 筛选工具栏 */}
      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="搜索任务 ID..."
          className="w-64"
        />
        <Select
          value={statusFilter}
          onValueChange={(v) => { setStatusFilter(v); setPage(1); }}
          options={[
            { value: '', label: '所有状态' },
            { value: 'queued', label: '排队中' },
            { value: 'running', label: '处理中' },
            { value: 'completed', label: '已完成' },
            { value: 'failed', label: '失败' },
            { value: 'cancelled', label: '已取消' },
          ]}
          placeholder="状态"
          className="w-32"
        />
        <Select
          value={typeFilter}
          onValueChange={(v) => { setTypeFilter(v); setPage(1); }}
          options={[
            { value: '', label: '所有类型' },
            { value: 'image_generation', label: '图片生成' },
            { value: 'script_generation', label: '剧本生成' },
            { value: 'storyboard_generation', label: '分镜生成' },
            { value: 'composition', label: '成片合成' },
          ]}
          placeholder="类型"
          className="w-36"
        />
        <div className="ml-auto text-sm text-muted-foreground">
          共 {total} 条任务
        </div>
      </div>

      {/* 任务列表 */}
      {isLoading ? (
        <LoadingSkeleton variant="list" />
      ) : tasks.length === 0 ? (
        <EmptyState
          icon={<RefreshCw className="h-8 w-8" />}
          title="暂无任务"
          description={
            statusFilter || typeFilter || search
              ? '没有找到匹配的任务，试试调整筛选条件'
              : '还没有任何 AI 生成任务，在项目中开始创作吧'
          }
        />
      ) : (
        <TaskTable
          tasks={tasks}
          onCancel={handleCancel}
          onRetry={handleRetry}
        />
      )}

      {/* 分页 */}
      {total > DEFAULT_PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={DEFAULT_PAGE_SIZE}
          total={total}
          onPageChange={setPage}
        />
      )}

      {/* 取消确认弹窗 */}
      <ConfirmDialog
        open={!!cancelTask}
        onOpenChange={(v) => !v && setCancelTask(null)}
        title="取消任务"
        description={`确认取消任务 #${cancelTask?.id.slice(0, 8)} 吗？正在处理中的任务可能无法立即停止。`}
        confirmText="取消任务"
        onConfirm={handleConfirmCancel}
        variant="danger"
        loading={cancelMut.isPending}
      />

      {/* 清空已完成确认弹窗 */}
      <ConfirmDialog
        open={showClear}
        onOpenChange={setShowClear}
        title="清空已完成任务"
        description={`确认清空所有已完成的任务记录吗？共 ${stats?.completed ?? 0} 条。此操作不可撤销。`}
        confirmText="清空"
        onConfirm={handleClearCompleted}
        variant="danger"
        loading={clearMut.isPending}
      />
    </div>
  );
}
