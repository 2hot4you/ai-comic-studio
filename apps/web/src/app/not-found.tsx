import Link from 'next/link';
import { Home } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background px-4 text-center">
      <h1 className="font-['Space_Grotesk'] text-7xl font-bold text-accent">404</h1>
      <p className="mt-4 text-xl text-foreground">页面不存在</p>
      <p className="mt-2 text-sm text-muted-foreground">
        你访问的页面可能已被移除或地址有误
      </p>
      <Link
        href="/projects"
        className="mt-8 inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-accent to-primary px-6 py-3 font-['Space_Grotesk'] font-bold text-primary-foreground transition-opacity hover:opacity-90"
      >
        <Home className="h-4 w-4" />
        回到首页
      </Link>
    </div>
  );
}
