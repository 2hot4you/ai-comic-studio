'use client';

import { useState, useCallback } from 'react';
import { Plus, ArrowUpDown, ArrowDown, ArrowUp } from 'lucide-react';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import { useProjects } from '@/hooks/use-projects';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { Pagination } from '@/components/shared/pagination';
import { SearchInput } from '@/components/shared/search-input';
import { ProjectStats } from '@/components/features/projects/project-stats';
import { ProjectList } from '@/components/features/projects/project-list';
import { ProjectCreateDialog } from '@/components/features/projects/project-create-dialog';

const SORT_OPTIONS = [
  { value: 'updatedAt', label: '最近更新' },
  { value: 'createdAt', label: '创建时间' },
  { value: 'name', label: '名称' },
] as const;

export default function ProjectsPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<string>('updatedAt');
  const [order, setOrder] = useState<'asc' | 'desc'>('desc');
  const [showCreateDialog, setShowCreateDialog] = useState(false);

  const { data, isLoading, isError, error } = useProjects({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    search: search || undefined,
    sort,
    order,
  });

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleSort = (value: string) => {
    if (sort === value) {
      setOrder((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSort(value);
      setOrder('desc');
    }
    setPage(1);
  };

  const currentSortLabel =
    SORT_OPTIONS.find((o) => o.value === sort)?.label ?? '排序';

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
      {/* 统计卡片区 */}
      <ProjectStats />

      {/* 标题栏 */}
      <div className="flex items-end justify-between">
        <div>
          <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-foreground">
            项目库
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            管理你的所有漫画项目，随时创建新作品
          </p>
        </div>
        <Button
          className="bg-gradient-to-r from-accent to-primary text-primary-foreground"
          onClick={() => setShowCreateDialog(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          新建项目
        </Button>
      </div>

      {/* 工具栏 */}
      <div className="flex items-center gap-4">
        <SearchInput
          value={search}
          onChange={handleSearch}
          placeholder="搜索项目..."
          className="w-80"
        />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm">
              <ArrowUpDown className="mr-2 h-4 w-4" />
              {currentSortLabel}
              {order === 'asc' ? (
                <ArrowUp className="ml-1 h-3 w-3" />
              ) : (
                <ArrowDown className="ml-1 h-3 w-3" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start">
            {SORT_OPTIONS.map((option) => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => handleSort(option.value)}
              >
                {option.label}
                {sort === option.value && (
                  <span className="ml-auto text-xs text-muted-foreground">
                    {order === 'asc' ? '↑' : '↓'}
                  </span>
                )}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* 项目列表 */}
      {isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="bg-surface-low overflow-hidden rounded-xl border border-border/10"
            >
              <Skeleton className="h-56 w-full" />
              <div className="space-y-3 p-5">
                <Skeleton className="h-5 w-3/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-1/2" />
                <Skeleton className="h-9 w-full" />
              </div>
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-lg font-semibold text-foreground">加载失败</p>
          <p className="mt-2 text-sm text-muted-foreground">
            {(error as Error)?.message ?? '无法加载项目列表，请稍后重试'}
          </p>
        </div>
      ) : (
        <ProjectList
          projects={data?.data ?? []}
          onCreateClick={() => setShowCreateDialog(true)}
        />
      )}

      {/* 分页 */}
      {data && data.total > DEFAULT_PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={DEFAULT_PAGE_SIZE}
          total={data.total}
          onPageChange={setPage}
        />
      )}

      {/* 新建项目弹窗 */}
      <ProjectCreateDialog
        open={showCreateDialog}
        onOpenChange={setShowCreateDialog}
      />
    </div>
  );
}
