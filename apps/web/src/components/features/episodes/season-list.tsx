'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Plus,
  Pencil,
  Trash2,
  Film,
} from 'lucide-react';
import type { Season } from '@ai-comic/shared';
import { cn } from '@/lib/cn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { EmptyState } from '@/components/shared/empty-state';
import { useDeleteSeason, useUpdateSeason } from '@/hooks/use-seasons';
import { EpisodeItem } from './episode-item';
import { EpisodeCreateDialog } from './episode-create-dialog';

interface SeasonListProps {
  seasons: Season[];
  projectId: string;
}

export function SeasonList({ seasons, projectId }: SeasonListProps) {
  if (seasons.length === 0) {
    return (
      <EmptyState
        icon={<Film className="h-8 w-8" />}
        title="还没有任何季"
        description="创建第一个季，然后开始添加剧集吧"
      />
    );
  }

  return (
    <div className="space-y-4">
      {seasons.map((season) => (
        <SeasonAccordion
          key={season.id}
          season={season}
          projectId={projectId}
        />
      ))}
    </div>
  );
}

interface SeasonAccordionProps {
  season: Season;
  projectId: string;
}

function SeasonAccordion({ season, projectId }: SeasonAccordionProps) {
  const [isOpen, setIsOpen] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState(season.name);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [showAddEpisode, setShowAddEpisode] = useState(false);

  const updateSeason = useUpdateSeason();
  const deleteSeason = useDeleteSeason();

  const handleSaveName = async () => {
    if (!editName.trim() || editName.trim() === season.name) {
      setIsEditing(false);
      setEditName(season.name);
      return;
    }

    await updateSeason.mutateAsync({
      id: season.id,
      projectId,
      dto: { name: editName.trim() },
    });
    setIsEditing(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSaveName();
    } else if (e.key === 'Escape') {
      setIsEditing(false);
      setEditName(season.name);
    }
  };

  const handleDelete = async () => {
    await deleteSeason.mutateAsync({ id: season.id, projectId });
    setShowDeleteConfirm(false);
  };

  const episodeCount = season.episodes?.length ?? 0;

  return (
    <>
      <div className="bg-surface-low overflow-hidden rounded-xl border border-border/10">
        {/* 季标题栏 */}
        <div className="flex items-center justify-between px-5 py-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsOpen(!isOpen)}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {isOpen ? (
                <ChevronDown className="h-5 w-5" />
              ) : (
                <ChevronRight className="h-5 w-5" />
              )}
            </button>

            {isEditing ? (
              <Input
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                onBlur={handleSaveName}
                onKeyDown={handleKeyDown}
                className="h-8 w-48"
                autoFocus
              />
            ) : (
              <h3 className="font-['Space_Grotesk'] text-base font-semibold text-foreground">
                {season.name}
              </h3>
            )}

            <span className="text-xs text-muted-foreground">
              ({episodeCount} 集)
            </span>
          </div>

          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowAddEpisode(true)}
              className="gap-1.5"
            >
              <Plus className="h-4 w-4" />
              添加集
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground"
              onClick={() => {
                setEditName(season.name);
                setIsEditing(true);
              }}
            >
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-muted-foreground hover:text-destructive"
              onClick={() => setShowDeleteConfirm(true)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* 集列表 */}
        <div
          className={cn(
            'overflow-hidden transition-all duration-300',
            isOpen ? 'max-h-[2000px] opacity-100' : 'max-h-0 opacity-0',
          )}
        >
          {episodeCount === 0 ? (
            <div className="border-t border-border/10 px-5 py-6 text-center text-sm text-muted-foreground">
              暂无剧集，点击「添加集」开始创建
            </div>
          ) : (
            <div className="space-y-2 border-t border-border/10 px-5 py-3">
              {season.episodes.map((episode, index) => (
                <EpisodeItem
                  key={episode.id}
                  episode={episode}
                  projectId={projectId}
                  index={index}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* 添加集弹窗 */}
      <EpisodeCreateDialog
        seasonId={season.id}
        projectId={projectId}
        open={showAddEpisode}
        onOpenChange={setShowAddEpisode}
      />

      {/* 删除季确认 */}
      <ConfirmDialog
        title="删除季"
        description={`确定要删除「${season.name}」吗？该季下的所有剧集也将被删除，此操作不可撤销。`}
        onConfirm={handleDelete}
        variant="danger"
        open={showDeleteConfirm}
        onOpenChange={setShowDeleteConfirm}
      />
    </>
  );
}
