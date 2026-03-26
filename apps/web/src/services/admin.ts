import { apiClient } from './api-client';
import type { User, ApiResponse, PaginatedData } from '@ai-comic/shared';

// ─── User Management ────────────────────────────────

export interface AdminUserListParams {
  page?: number;
  pageSize?: number;
  search?: string;
  role?: string;
  status?: string;
}

export interface CreateUserDto {
  username: string;
  displayName: string;
  password: string;
  role: 'admin' | 'member';
}

export interface UpdateUserDto {
  displayName?: string;
  role?: 'admin' | 'member';
}

export interface ResetPasswordResult {
  tempPassword: string;
}

// ─── AI Model Config ────────────────────────────────

export type AIModelType = 'text2text' | 'text2image' | 'image2video' | 'tts' | 'image_understanding';
export type AIModelStatus = 'online' | 'offline' | 'untested';

export interface AIModel {
  id: string;
  name: string;
  type: AIModelType;
  provider: string;
  endpoint: string;
  apiKey: string; // masked on read
  modelId: string;
  isDefault: boolean;
  isEnabled: boolean;
  status: AIModelStatus;
  latency: number | null;
  params: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAIModelDto {
  name: string;
  type: AIModelType;
  provider: string;
  endpoint: string;
  apiKey: string;
  modelId: string;
  params?: Record<string, unknown>;
}

export interface UpdateAIModelDto {
  name?: string;
  provider?: string;
  endpoint?: string;
  apiKey?: string;
  modelId?: string;
  params?: Record<string, unknown>;
}

export interface TestConnectionResult {
  success: boolean;
  latency: number;
  error?: string;
}

// ─── System Settings ────────────────────────────────

export interface SystemSettings {
  // 站点设置
  siteName: string;
  siteDescription: string;
  logoUrl: string | null;
  loginBgUrl: string | null;
  // 存储设置
  storageType: 'local' | 's3' | 'oss';
  storagePath: string;
  s3Endpoint: string;
  s3AccessKey: string;
  s3SecretKey: string;
  s3Bucket: string;
  s3Region: string;
  // 任务设置
  maxConcurrentTasks: number;
  maxUserConcurrentTasks: number;
  taskTimeout: number;
  autoSaveInterval: number;
  // 安全设置
  loginLockAttempts: number;
  loginLockDuration: number;
  sessionExpiry: number;
}

// ─── Audit Logs ─────────────────────────────────────

export interface AuditLog {
  id: string;
  userId: string;
  username: string;
  module: string;
  action: string;
  targetType: string | null;
  targetId: string | null;
  detail: string;
  metadata: Record<string, unknown> | null;
  ipAddress: string;
  createdAt: string;
}

export interface AuditLogListParams {
  page?: number;
  pageSize?: number;
  userId?: string;
  module?: string;
  action?: string;
  startDate?: string;
  endDate?: string;
  search?: string;
}

// ─── API ────────────────────────────────────────────

export const adminApi = {
  // Users
  getUsers: (params: AdminUserListParams) =>
    apiClient.get('/admin/users', { params }) as unknown as Promise<ApiResponse<PaginatedData<User>>>,

  createUser: (dto: CreateUserDto) =>
    apiClient.post('/admin/users', dto) as unknown as Promise<ApiResponse<User & { tempPassword: string }>>,

  updateUser: (id: string, dto: UpdateUserDto) =>
    apiClient.put(`/admin/users/${id}`, dto) as unknown as Promise<ApiResponse<User>>,

  toggleUserStatus: (id: string, enabled: boolean) =>
    apiClient.put(`/admin/users/${id}/status`, { status: enabled ? 'active' : 'disabled' }) as unknown as Promise<ApiResponse<User>>,

  resetPassword: (id: string) =>
    apiClient.post(`/admin/users/${id}/reset-password`) as unknown as Promise<ApiResponse<ResetPasswordResult>>,

  deleteUser: (id: string) =>
    apiClient.delete(`/admin/users/${id}`),

  getUserStats: () =>
    apiClient.get('/admin/users/stats') as unknown as Promise<ApiResponse<{ total: number; active: number; disabled: number }>>,

  // AI Models
  getModels: (type?: string) =>
    apiClient.get('/admin/models', { params: type ? { type } : {} }) as unknown as Promise<ApiResponse<AIModel[]>>,

  createModel: (dto: CreateAIModelDto) =>
    apiClient.post('/admin/models', dto) as unknown as Promise<ApiResponse<AIModel>>,

  updateModel: (id: string, dto: UpdateAIModelDto) =>
    apiClient.put(`/admin/models/${id}`, dto) as unknown as Promise<ApiResponse<AIModel>>,

  deleteModel: (id: string) =>
    apiClient.delete(`/admin/models/${id}`),

  testModelConnection: (id: string) =>
    apiClient.post(`/admin/models/${id}/test`) as unknown as Promise<ApiResponse<TestConnectionResult>>,

  setDefaultModel: (id: string) =>
    apiClient.put(`/admin/models/${id}/default`) as unknown as Promise<ApiResponse<AIModel>>,

  toggleModelStatus: (id: string, enabled: boolean) =>
    apiClient.put(`/admin/models/${id}/status`, { isEnabled: enabled }) as unknown as Promise<ApiResponse<AIModel>>,

  // System Settings
  getSettings: () =>
    apiClient.get('/admin/settings') as unknown as Promise<ApiResponse<SystemSettings>>,

  updateSettings: (settings: Partial<SystemSettings>) =>
    apiClient.put('/admin/settings', settings) as unknown as Promise<ApiResponse<SystemSettings>>,

  testStorageConnection: () =>
    apiClient.post('/admin/settings/test-storage') as unknown as Promise<ApiResponse<{ success: boolean; error?: string }>>,

  // Audit Logs
  getAuditLogs: (params: AuditLogListParams) =>
    apiClient.get('/admin/audit-logs', { params }) as unknown as Promise<ApiResponse<PaginatedData<AuditLog>>>,

  exportAuditLogs: (params: AuditLogListParams) =>
    apiClient.get('/admin/audit-logs/export', { params, responseType: 'blob' }),

  // Task Center (Admin)
  getTaskList: (params: { page?: number; pageSize?: number; status?: string; type?: string; userId?: string }) =>
    apiClient.get('/admin/tasks', { params }) as unknown as Promise<ApiResponse<PaginatedData<any>>>,

  getTaskStats: () =>
    apiClient.get('/admin/tasks/stats') as unknown as Promise<ApiResponse<{
      total: number;
      byStatus: { queued: number; running: number; completed: number; failed: number; cancelled: number };
      todayCompleted: number;
      todayCreated: number;
    }>>,

  cancelTask: (id: string) =>
    apiClient.post(`/admin/tasks/${id}/cancel`),

  retryTask: (id: string) =>
    apiClient.post(`/admin/tasks/${id}/retry`),
};
