'use client';

import { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { authApi } from '@/services/auth';
import { useAuthStore } from '@/stores/auth.store';
import { toastSuccess, toastError } from '@/stores/toast.store';

const AUTH_ME_KEY = ['auth', 'me'] as const;

export function useAuth() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { user, isAuthenticated, setAuth, clearAuth } = useAuthStore();

  // Check current auth status
  const { isLoading: isChecking } = useQuery({
    queryKey: AUTH_ME_KEY,
    queryFn: async () => {
      // apiClient interceptor already unwraps response.data,
      // so authApi.getMe() returns { code, data: user }
      const res: any = await authApi.getMe();
      return res.data;
    },
    enabled: !user,
    retry: false,
  });

  // Login mutation
  const loginMutation = useMutation({
    mutationFn: authApi.login,
    onSuccess: (res: any) => {
      // apiClient interceptor already unwraps response.data,
      // so res = { code, data: { user, accessToken, refreshToken } }
      const result = res.data;
      setAuth(result.user, result.accessToken);
      toastSuccess('登录成功', `欢迎回来，${result.user.username}`);
      router.push('/projects');
    },
    onError: () => {
      toastError('登录失败', '用户名或密码错误');
    },
  });

  // Logout
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {
      // Ignore logout API errors
    } finally {
      clearAuth();
      queryClient.clear();
      router.push('/login');
      toastSuccess('已退出登录');
    }
  }, [clearAuth, queryClient, router]);

  // Change password
  const changePasswordMutation = useMutation({
    mutationFn: authApi.changePassword,
    onSuccess: () => {
      toastSuccess('密码修改成功');
    },
    onError: () => {
      toastError('密码修改失败', '请检查当前密码是否正确');
    },
  });

  return {
    user,
    isAuthenticated,
    isChecking,
    login: loginMutation.mutateAsync,
    isLoggingIn: loginMutation.isPending,
    logout,
    changePassword: changePasswordMutation.mutateAsync,
    isChangingPassword: changePasswordMutation.isPending,
  };
}
