'use client';

import { FolderOpen } from 'lucide-react';
import type { ProjectWithStats } from '@ai-comic/shared';
import { EmptyState } from '@/components/shared/empty-state';
import { ProjectCard } from './project-card';

interface ProjectListProps {
  projects: ProjectWithStats[];
  onCreateClick?: () => void;
}

export function ProjectList({ projects, onCreateClick }: ProjectListProps) {
  if (projects.length === 0) {
    return (
      <EmptyState
        icon={<FolderOpen className="h-8 w-8" />}
        title="还没有项目"
        description="创建你的第一个漫画项目，开始 AI 创作之旅吧"
        action={
          onCreateClick
            ? { label: '创建项目', onClick: onCreateClick }
            : undefined
        }
      />
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {projects.map((project) => (
        <ProjectCard key={project.id} project={project} />
      ))}
    </div>
  );
}
