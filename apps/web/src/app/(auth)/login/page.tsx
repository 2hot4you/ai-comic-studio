import { LoginForm } from '@/components/features/auth/login-form';
import { Sparkles } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="flex min-h-screen">
      {/* 左侧品牌视觉区 — 桌面端显示 */}
      <div className="relative hidden w-3/5 overflow-hidden lg:flex lg:flex-col lg:items-center lg:justify-center">
        {/* 渐变背景 */}
        <div className="absolute inset-0 bg-gradient-to-br from-accent/30 via-background to-primary/20" />

        {/* 抽象装饰圆 */}
        <div className="absolute -top-32 -left-32 h-96 w-96 rounded-full bg-accent/10 blur-3xl" />
        <div className="absolute -right-24 -bottom-24 h-80 w-80 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute top-1/3 right-1/4 h-64 w-64 rounded-full bg-ring/8 blur-2xl" />

        {/* 内容 */}
        <div className="relative z-10 max-w-md px-8 text-center">
          {/* Logo */}
          <div className="mx-auto mb-8 flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-accent to-primary shadow-lg shadow-accent/25">
            <Sparkles className="h-10 w-10 text-white" />
          </div>

          <h1 className="mb-4 font-['Space_Grotesk'] text-4xl font-bold text-foreground">
            AI Comic Studio
          </h1>
          <p className="mb-2 font-['Manrope'] text-lg text-primary">
            AI 驱动的漫剧内容生产工具
          </p>
          <p className="font-['Manrope'] text-sm text-muted-foreground">
            从剧本到成片，一站式漫剧创作工作流
          </p>

          {/* 装饰线 */}
          <div className="mt-12 flex items-center justify-center gap-2">
            <div className="h-px w-16 bg-gradient-to-r from-transparent to-accent/50" />
            <div className="h-1.5 w-1.5 rounded-full bg-accent/60" />
            <div className="h-px w-16 bg-gradient-to-l from-transparent to-accent/50" />
          </div>
        </div>
      </div>

      {/* 右侧登录表单区 */}
      <div className="flex w-full items-center justify-center bg-surface-low px-6 py-12 lg:w-2/5">
        <div className="w-full max-w-sm">
          {/* 移动端 Logo */}
          <div className="mb-8 text-center lg:hidden">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-xl bg-gradient-to-br from-accent to-primary">
              <Sparkles className="h-7 w-7 text-white" />
            </div>
            <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-foreground">
              AI Comic Studio
            </h1>
          </div>

          <LoginForm />
        </div>
      </div>
    </div>
  );
}
