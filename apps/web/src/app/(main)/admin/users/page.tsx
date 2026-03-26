'use client';

import { useState, useCallback } from 'react';
import { UserPlus } from 'lucide-react';
import type { User } from '@ai-comic/shared';
import { Button } from '@/components/ui/button';
import { SearchInput } from '@/components/shared/search-input';
import { Select } from '@/components/ui/select';
import { Pagination } from '@/components/shared/pagination';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import {
  UserStats,
  UserTable,
  CreateUserDialog,
  EditUserDialog,
  ResetPasswordDialog,
} from '@/components/features/admin';
import {
  useAdminUsers,
  useUserStats,
  useCreateUser,
  useUpdateUser,
  useToggleUserStatus,
  useResetPassword,
  useDeleteUser,
} from '@/hooks/use-admin';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';

export default function UsersPage() {
  // Filters
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  // Dialog states
  const [createOpen, setCreateOpen] = useState(false);
  const [editUser, setEditUser] = useState<User | null>(null);
  const [resetUser, setResetUser] = useState<User | null>(null);
  const [deleteUser, setDeleteUser] = useState<User | null>(null);

  // Queries
  const { data: usersData, isLoading } = useAdminUsers({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    search: search || undefined,
    role: roleFilter || undefined,
    status: statusFilter || undefined,
  });
  const { data: stats } = useUserStats();

  // Mutations
  const createMut = useCreateUser();
  const updateMut = useUpdateUser();
  const toggleMut = useToggleUserStatus();
  const resetMut = useResetPassword();
  const deleteMut = useDeleteUser();

  const handleCreate = useCallback(
    async (data: { username: string; displayName: string; password: string; role: 'admin' | 'member' }) => {
      await createMut.mutateAsync(data);
      setCreateOpen(false);
    },
    [createMut],
  );

  const handleEdit = useCallback(
    async (id: string, dto: { displayName?: string; role?: 'admin' | 'member' }) => {
      await updateMut.mutateAsync({ id, dto });
      setEditUser(null);
    },
    [updateMut],
  );

  const handleToggle = useCallback(
    (user: User) => {
      toggleMut.mutate({ id: user.id, enabled: user.status !== 'active' });
    },
    [toggleMut],
  );

  const handleResetPassword = useCallback(
    async (id: string) => {
      return await resetMut.mutateAsync(id);
    },
    [resetMut],
  );

  const handleDelete = useCallback(
    async () => {
      if (!deleteUser) return;
      await deleteMut.mutateAsync(deleteUser.id);
      setDeleteUser(null);
    },
    [deleteUser, deleteMut],
  );

  const users = usersData?.data ?? [];
  const total = usersData?.total ?? 0;

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-foreground">用户管理</h1>
          <p className="mt-1 text-sm text-muted-foreground">管理系统用户账号和权限</p>
        </div>
        <Button
          onClick={() => setCreateOpen(true)}
          leftIcon={<UserPlus className="h-4 w-4" />}
        >
          创建用户
        </Button>
      </div>

      {/* Stats */}
      <UserStats stats={stats} />

      {/* Filters */}
      <div className="flex items-center gap-3">
        <SearchInput
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="搜索用户名、显示名..."
          className="w-64"
        />
        <Select
          value={roleFilter}
          onValueChange={(v) => { setRoleFilter(v); setPage(1); }}
          options={[
            { value: '', label: '所有角色' },
            { value: 'admin', label: '管理员' },
            { value: 'member', label: '成员' },
          ]}
          placeholder="角色"
          className="w-32"
        />
        <Select
          value={statusFilter}
          onValueChange={(v) => { setStatusFilter(v); setPage(1); }}
          options={[
            { value: '', label: '所有状态' },
            { value: 'active', label: '活跃' },
            { value: 'disabled', label: '已禁用' },
          ]}
          placeholder="状态"
          className="w-32"
        />
      </div>

      {/* Table */}
      {isLoading ? (
        <LoadingSkeleton variant="list" />
      ) : users.length === 0 ? (
        <EmptyState
          title="暂无用户"
          description="创建第一个用户来开始使用系统"
          action={{ label: '创建用户', onClick: () => setCreateOpen(true) }}
        />
      ) : (
        <>
          <UserTable
            users={users}
            onEdit={setEditUser}
            onResetPassword={setResetUser}
            onToggleStatus={handleToggle}
            onDelete={setDeleteUser}
          />
          <Pagination
            page={page}
            pageSize={DEFAULT_PAGE_SIZE}
            total={total}
            onPageChange={setPage}
          />
        </>
      )}

      {/* Dialogs */}
      <CreateUserDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onSubmit={handleCreate}
        loading={createMut.isPending}
      />
      <EditUserDialog
        open={!!editUser}
        onOpenChange={(v) => !v && setEditUser(null)}
        user={editUser}
        onSubmit={handleEdit}
        loading={updateMut.isPending}
      />
      <ResetPasswordDialog
        open={!!resetUser}
        onOpenChange={(v) => !v && setResetUser(null)}
        user={resetUser}
        onConfirm={handleResetPassword}
        loading={resetMut.isPending}
      />
      <ConfirmDialog
        open={!!deleteUser}
        onOpenChange={(v) => !v && setDeleteUser(null)}
        title="删除用户"
        description={`确认删除用户 "${deleteUser?.username}" 吗？该用户创建的内容将保留。`}
        confirmText="删除"
        onConfirm={handleDelete}
        variant="danger"
        loading={deleteMut.isPending}
      />
    </div>
  );
}
