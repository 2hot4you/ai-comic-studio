import { apiClient } from './api-client';
import type { Task, TaskStatus, TaskType, ApiResponse, PaginatedData } from '@ai-comic/shared';

export interface TaskListParams {
  page?: number;
  pageSize?: number;
  status?: TaskStatus;
  type?: TaskType;
  projectId?: string;
  search?: string;
}

export interface TaskStats {
  total: number;
  queued: number;
  running: number;
  completed: number;
  failed: number;
}

export const tasksApi = {
  getList: (params: TaskListParams) =>
    apiClient.get('/tasks', { params }) as unknown as Promise<ApiResponse<PaginatedData<Task>>>,

  getById: (id: string) =>
    apiClient.get(`/tasks/${id}`) as unknown as Promise<ApiResponse<Task>>,

  getStats: () =>
    apiClient.get('/tasks/stats') as unknown as Promise<ApiResponse<TaskStats>>,

  cancel: (id: string) =>
    apiClient.post(`/tasks/${id}/cancel`) as unknown as Promise<ApiResponse<Task>>,

  retry: (id: string) =>
    apiClient.post(`/tasks/${id}/retry`) as unknown as Promise<ApiResponse<Task>>,

  batchCancel: (ids: string[]) =>
    apiClient.post('/tasks/batch-cancel', { taskIds: ids }),

  clearCompleted: () =>
    apiClient.delete('/tasks/completed'),
};
