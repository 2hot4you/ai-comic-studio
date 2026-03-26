'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Pencil, Plus } from 'lucide-react';
import { useProject, useProjectStats } from '@/hooks/use-projects';
import { useSeasons } from '@/hooks/use-seasons';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EpisodeStats } from '@/components/features/episodes/episode-stats';
import { SeasonList } from '@/components/features/episodes/season-list';
import { SeasonCreateDialog } from '@/components/features/episodes/season-create-dialog';
import { ProjectEditDialog } from '@/components/features/projects/project-edit-dialog';

export default function ProjectDetailPage() {
  const params = useParams<{ projectId: string }>();
  const router = useRouter();
  const projectId = params.projectId;

  const { data: project, isLoading: projectLoading, isError: projectError } = useProject(projectId);
  const { data: stats, isLoading: statsLoading } = useProjectStats(projectId);
  const { data: seasons, isLoading: seasonsLoading, isError: seasonsError } = useSeasons(projectId);

  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showCreateSeason, setShowCreateSeason] = useState(false);

  // 加载状态
  if (projectLoading) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        <div className="flex items-center gap-4">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-48" />
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-xl" />
      </div>
    );
  }

  // 错误状态
  if (projectError || !project) {
    return (
      <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <p className="text-lg font-semibold text-foreground">
            项目未找到
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            该项目可能已被删除或无权访问
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => router.push('/projects')}
          >
            <ArrowLeft className="mr-2 h-4 w-4" />
            返回项目库
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 px-6 py-8">
      {/* 面包屑 + 标题 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push('/projects')}
            className="flex items-center gap-1 text-sm text-muted-foreground transition-colors hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            返回项目库
          </button>
          <span className="text-muted-foreground">/</span>
          <h1 className="font-['Space_Grotesk'] text-2xl font-bold tracking-tight text-foreground">
            {project.name}
          </h1>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setShowEditDialog(true)}
        >
          <Pencil className="mr-2 h-4 w-4" />
          编辑项目信息
        </Button>
      </div>

      {/* 项目描述 */}
      {project.description && (
        <p className="text-sm text-muted-foreground">{project.description}</p>
      )}

      {/* 统计卡片 */}
      <EpisodeStats stats={stats} isLoading={statsLoading} />

      {/* 季集管理标题 */}
      <div className="flex items-center justify-between">
        <h2 className="font-['Space_Grotesk'] text-xl font-bold tracking-tight text-foreground">
          季集管理
        </h2>
        <Button
          className="bg-gradient-to-r from-accent to-primary text-primary-foreground"
          onClick={() => setShowCreateSeason(true)}
        >
          <Plus className="mr-2 h-4 w-4" />
          新建季
        </Button>
      </div>

      {/* 季列表 */}
      {seasonsLoading ? (
        <div className="space-y-4">
          {Array.from({ length: 2 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : seasonsError ? (
        <div className="flex flex-col items-center justify-center py-12 text-center">
          <p className="text-lg font-semibold text-foreground">加载失败</p>
          <p className="mt-2 text-sm text-muted-foreground">
            无法加载季集数据，请稍后重试
          </p>
        </div>
      ) : (
        <SeasonList seasons={seasons ?? []} projectId={projectId} />
      )}

      {/* 编辑项目弹窗 */}
      <ProjectEditDialog
        project={project}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />

      {/* 新建季弹窗 */}
      <SeasonCreateDialog
        projectId={projectId}
        nextSeasonNumber={(seasons?.length ?? 0) + 1}
        open={showCreateSeason}
        onOpenChange={setShowCreateSeason}
      />
    </div>
  );
}
