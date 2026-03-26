import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import {
  adminApi,
  type AdminUserListParams,
  type CreateUserDto,
  type UpdateUserDto,
  type CreateAIModelDto,
  type UpdateAIModelDto,
  type AuditLogListParams,
  type SystemSettings,
} from '@/services/admin';
import { toastSuccess, toastError } from '@/stores/toast.store';

// ─── Users ──────────────────────────────────────────

export function useAdminUsers(params: AdminUserListParams = {}) {
  return useQuery({
    queryKey: queryKeys.admin.users(params as Record<string, unknown>),
    queryFn: () => adminApi.getUsers(params),
    select: (res) => res.data,
  });
}

export function useUserStats() {
  return useQuery({
    queryKey: ['admin', 'user-stats'],
    queryFn: () => adminApi.getUserStats(),
    select: (res) => res.data,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateUserDto) => adminApi.createUser(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      qc.invalidateQueries({ queryKey: ['admin', 'user-stats'] });
      toastSuccess('用户创建成功');
    },
    onError: () => toastError('创建失败', '请检查用户名是否重复'),
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateUserDto }) =>
      adminApi.updateUser(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      toastSuccess('用户信息已更新');
    },
    onError: () => toastError('更新失败'),
  });
}

export function useToggleUserStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      adminApi.toggleUserStatus(id, enabled),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      qc.invalidateQueries({ queryKey: ['admin', 'user-stats'] });
      toastSuccess(vars.enabled ? '用户已启用' : '用户已禁用');
    },
    onError: () => toastError('操作失败'),
  });
}

export function useResetPassword() {
  return useMutation({
    mutationFn: (id: string) => adminApi.resetPassword(id),
    onSuccess: () => toastSuccess('密码已重置'),
    onError: () => toastError('重置密码失败'),
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteUser(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'users'] });
      qc.invalidateQueries({ queryKey: ['admin', 'user-stats'] });
      toastSuccess('用户已删除');
    },
    onError: () => toastError('删除失败'),
  });
}

// ─── AI Models ──────────────────────────────────────

export function useAdminModels(type?: string) {
  return useQuery({
    queryKey: queryKeys.admin.models(type),
    queryFn: () => adminApi.getModels(type),
    select: (res) => res.data,
  });
}

export function useCreateModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAIModelDto) => adminApi.createModel(dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'models'] });
      toastSuccess('模型添加成功');
    },
    onError: () => toastError('添加失败'),
  });
}

export function useUpdateModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateAIModelDto }) =>
      adminApi.updateModel(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'models'] });
      toastSuccess('模型配置已更新');
    },
    onError: () => toastError('更新失败'),
  });
}

export function useDeleteModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.deleteModel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'models'] });
      toastSuccess('模型已删除');
    },
    onError: () => toastError('删除失败'),
  });
}

export function useTestModelConnection() {
  return useMutation({
    mutationFn: (id: string) => adminApi.testModelConnection(id),
  });
}

export function useSetDefaultModel() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => adminApi.setDefaultModel(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin', 'models'] });
      toastSuccess('已设为默认模型');
    },
    onError: () => toastError('设置失败'),
  });
}

export function useToggleModelStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, enabled }: { id: string; enabled: boolean }) =>
      adminApi.toggleModelStatus(id, enabled),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin', 'models'] });
      toastSuccess(vars.enabled ? '模型已启用' : '模型已禁用');
    },
    onError: () => toastError('操作失败'),
  });
}

// ─── System Settings ────────────────────────────────

export function useSystemSettings() {
  return useQuery({
    queryKey: queryKeys.admin.settings(),
    queryFn: () => adminApi.getSettings(),
    select: (res) => res.data,
  });
}

export function useUpdateSettings() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (settings: Partial<SystemSettings>) =>
      adminApi.updateSettings(settings),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: queryKeys.admin.settings() });
      toastSuccess('设置已保存');
    },
    onError: () => toastError('保存失败'),
  });
}

export function useTestStorageConnection() {
  return useMutation({
    mutationFn: () => adminApi.testStorageConnection(),
  });
}

// ─── Audit Logs ─────────────────────────────────────

export function useAuditLogs(params: AuditLogListParams = {}) {
  return useQuery({
    queryKey: queryKeys.admin.auditLogs(params as Record<string, unknown>),
    queryFn: () => adminApi.getAuditLogs(params),
    select: (res) => res.data,
  });
}

export function useExportAuditLogs() {
  return useMutation({
    mutationFn: (params: AuditLogListParams) => adminApi.exportAuditLogs(params),
    onSuccess: () => toastSuccess('日志导出成功'),
    onError: () => toastError('导出失败'),
  });
}
