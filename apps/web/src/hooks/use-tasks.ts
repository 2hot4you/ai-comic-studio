import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import { tasksApi, type TaskListParams } from '@/services/tasks';
import { toastSuccess, toastError } from '@/stores/toast.store';

export function useTasks(params: TaskListParams = {}) {
  return useQuery({
    queryKey: queryKeys.tasks.list(params as Record<string, unknown>),
    queryFn: () => tasksApi.getList(params),
    select: (res) => res.data,
    refetchInterval: 10000, // 10s 轮询刷新
  });
}

export function useTaskStats() {
  return useQuery({
    queryKey: queryKeys.tasks.stats(),
    queryFn: () => tasksApi.getStats(),
    select: (res) => res.data,
    refetchInterval: 10000,
  });
}

export function useCancelTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.cancel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
      toastSuccess('任务已取消');
    },
    onError: () => toastError('取消失败'),
  });
}

export function useRetryTask() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => tasksApi.retry(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
      toastSuccess('任务已重新提交');
    },
    onError: () => toastError('重试失败'),
  });
}

export function useClearCompletedTasks() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => tasksApi.clearCompleted(),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.tasks.all });
      toastSuccess('已清空完成的任务');
    },
    onError: () => toastError('清空失败'),
  });
}
