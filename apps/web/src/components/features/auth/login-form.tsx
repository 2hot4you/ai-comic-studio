'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { User, Lock, Eye, EyeOff, ArrowRight, Loader2 } from 'lucide-react';
import { cn } from '@/lib/cn';
import { useAuthStore } from '@/stores/auth.store';
import { authApi } from '@/services/auth';

export function LoginForm() {
  const router = useRouter();
  const { isAuthenticated, setAuth } = useAuthStore();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // 已登录检测
  useEffect(() => {
    if (isAuthenticated) {
      router.replace('/projects');
    }
  }, [isAuthenticated, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // 表单校验
    if (!username.trim()) {
      setError('请输入用户名');
      return;
    }
    if (!password) {
      setError('请输入密码');
      return;
    }

    setIsLoading(true);

    try {
      const res: any = await authApi.login({ username: username.trim(), password, rememberMe });
      const data = res?.data ?? res;
      setAuth(data.user, data.accessToken);
      router.push('/projects');
    } catch (err: any) {
      const status = err?.status || err?.response?.status;
      if (status === 401) {
        setError('用户名或密码错误');
      } else if (status === 423) {
        setError('账号已临时锁定，请 15 分钟后重试或联系管理员');
      } else {
        setError(err?.message || '登录失败，请稍后重试');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="mb-8">
        <h2 className="font-['Space_Grotesk'] text-2xl font-bold text-foreground">
          欢迎回来
        </h2>
        <p className="mt-2 font-['Manrope'] text-sm text-muted-foreground">
          登录你的账号以继续创作
        </p>
      </div>

      {/* 用户名输入框 */}
      <div className="group relative">
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="用户名"
          autoComplete="username"
          className={cn(
            'w-full border-b-2 border-border bg-transparent px-0 py-3 font-[\'Manrope\'] text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground',
            'focus:border-accent',
          )}
        />
        <User className="absolute right-0 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground transition-colors group-focus-within:text-accent" />
      </div>

      {/* 密码输入框 */}
      <div className="group relative">
        <input
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="密码"
          autoComplete="current-password"
          className={cn(
            'w-full border-b-2 border-border bg-transparent px-0 py-3 pr-16 font-[\'Manrope\'] text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground',
            'focus:border-accent',
          )}
        />
        <div className="absolute right-0 top-1/2 flex -translate-y-1/2 items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="text-muted-foreground transition-colors hover:text-foreground"
            tabIndex={-1}
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
          <Lock className="h-4 w-4 text-muted-foreground transition-colors group-focus-within:text-accent" />
        </div>
      </div>

      {/* 记住登录 + 忘记密码 */}
      <div className="flex items-center justify-between">
        <label className="flex cursor-pointer items-center gap-2 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
            className="h-4 w-4 rounded border-border bg-input accent-accent"
          />
          记住登录状态
        </label>
        <span className="text-xs text-muted-foreground">
          忘记密码？请联系管理员
        </span>
      </div>

      {/* 错误提示 */}
      {error && (
        <div className="rounded-md bg-red-950/50 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* 登录按钮 */}
      <button
        type="submit"
        disabled={isLoading}
        className={cn(
          'flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-accent to-primary px-4 py-3 font-[\'Space_Grotesk\'] font-bold text-primary-foreground transition-opacity',
          'hover:opacity-90',
          'disabled:cursor-not-allowed disabled:opacity-50',
        )}
      >
        {isLoading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            登录中...
          </>
        ) : (
          <>
            登录
            <ArrowRight className="h-4 w-4" />
          </>
        )}
      </button>
    </form>
  );
}
