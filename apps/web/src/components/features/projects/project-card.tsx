'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { MoreHorizontal, Pencil, Trash2, Users, Film, Package, Clock } from 'lucide-react';
import type { ProjectWithStats } from '@ai-comic/shared';
import { cn } from '@/lib/cn';
import { formatRelativeTime } from '@/lib/format';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { useDeleteProject } from '@/hooks/use-projects';
import { ProjectEditDialog } from './project-edit-dialog';

interface ProjectCardProps {
  project: ProjectWithStats;
}

export function ProjectCard({ project }: ProjectCardProps) {
  const router = useRouter();
  const deleteProject = useDeleteProject();
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const handleOpen = () => {
    router.push(`/projects/${project.id}`);
  };

  const handleDelete = async () => {
    await deleteProject.mutateAsync(project.id);
    setShowDeleteConfirm(false);
  };

  return (
    <>
      <div
        className={cn(
          'bg-surface-low group relative overflow-hidden rounded-xl border border-border/10',
          'transition-all duration-300 hover:-translate-y-1 hover:shadow-lg',
        )}
      >
        {/* 封面区域 */}
        <div className="relative h-56 overflow-hidden">
          {project.coverUrl ? (
            <img
              src={project.coverUrl}
              alt={project.name}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="h-full w-full bg-gradient-to-br from-purple-600/30 via-blue-600/20 to-pink-600/30" />
          )}
          {/* 渐变遮罩 */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

          {/* 三点菜单 */}
          <div className="absolute right-3 top-3 opacity-0 transition-opacity group-hover:opacity-100">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-8 w-8 bg-black/40 text-white backdrop-blur-sm hover:bg-black/60"
                >
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setShowEditDialog(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  编辑项目
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => setShowDeleteConfirm(true)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  删除项目
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* 内容区域 */}
        <div className="p-5">
          <h3 className="font-['Space_Grotesk'] text-foreground mb-3 text-lg font-bold tracking-tight">
            {project.name}
          </h3>

          {project.description && (
            <p className="text-muted-foreground mb-3 line-clamp-2 text-sm">
              {project.description}
            </p>
          )}

          {/* 资产统计 */}
          <div className="mb-3 flex items-center gap-4 text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Users className="h-3.5 w-3.5" />
              {project.characterCount ?? 0} 角色
            </span>
            <span className="flex items-center gap-1">
              <Film className="h-3.5 w-3.5" />
              {project.sceneCount ?? 0} 场景
            </span>
            <span className="flex items-center gap-1">
              <Package className="h-3.5 w-3.5" />
              {project.propCount ?? 0} 道具
            </span>
          </div>

          {/* 时间信息 */}
          <div className="mb-4 flex items-center gap-1 text-xs text-tertiary">
            <Clock className="h-3 w-3" />
            <span>最近编辑 {formatRelativeTime(project.updatedAt)}</span>
          </div>

          {/* 打开按钮 */}
          <Button
            variant="outline"
            className="w-full"
            onClick={handleOpen}
          >
            打开项目
          </Button>
        </div>
      </div>

      {/* 编辑弹窗 */}
      <ProjectEditDialog
        project={project}
        open={showEditDialog}
        onOpenChange={setShowEditDialog}
      />

      {/* 删除确认 */}
      <ConfirmDialog
        title="删除项目"
        description={`确定要删除项目「${project.name}」吗？此操作不可撤销，项目中的所有数据都将被永久删除。`}
        onConfirm={handleDelete}
        variant="danger"
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
      />
    </>
  );
}
