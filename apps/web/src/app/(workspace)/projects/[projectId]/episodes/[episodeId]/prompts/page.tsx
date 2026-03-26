'use client';

import { useState, useCallback, useMemo } from 'react';
import { useParams } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace.store';
import {
  usePrompts,
  usePromptVersions,
  useUpdatePrompt,
  useResetPrompt,
  useRestorePromptVersion,
  useTestPrompt,
} from '@/hooks/use-prompts';
import { PromptCategoryTabs } from '@/components/features/prompts/prompt-category-tabs';
import { PromptEditor } from '@/components/features/prompts/prompt-editor';
import { PromptVersionHistory } from '@/components/features/prompts/prompt-version-history';
import { PromptTestDialog } from '@/components/features/prompts/prompt-test-dialog';
import type { PromptCategory, TestPromptResult } from '@/services/prompts';

export default function PromptsPage() {
  const params = useParams<{ projectId: string; episodeId: string }>();
  const { currentEpisodeId } = useWorkspaceStore();
  const episodeId = params.episodeId || currentEpisodeId || '';

  const [activeCategory, setActiveCategory] = useState<PromptCategory>('storyboard_generation');
  const [testDialogOpen, setTestDialogOpen] = useState(false);

  // Queries
  const { data: prompts = [] } = usePrompts(episodeId);
  const activePrompt = useMemo(
    () => prompts.find((p) => p.category === activeCategory) || null,
    [prompts, activeCategory],
  );
  const { data: versions = [] } = usePromptVersions(activePrompt?.id || '');

  // Mutations
  const updatePrompt = useUpdatePrompt();
  const resetPrompt = useResetPrompt();
  const restoreVersion = useRestorePromptVersion();
  const testPrompt = useTestPrompt();

  // Handlers
  const handleSave = useCallback(
    (content: string) => {
      if (!activePrompt) return;
      updatePrompt.mutate({ id: activePrompt.id, dto: { content } });
    },
    [activePrompt, updatePrompt],
  );

  const handleReset = useCallback(() => {
    if (!activePrompt) return;
    if (confirm('确定恢复为系统默认模板？自定义内容将丢失。')) {
      resetPrompt.mutate(activePrompt.id);
    }
  }, [activePrompt, resetPrompt]);

  const handleToggleCustom = useCallback(
    (isCustom: boolean) => {
      if (!activePrompt) return;
      updatePrompt.mutate({ id: activePrompt.id, dto: { isCustom } });
    },
    [activePrompt, updatePrompt],
  );

  const handleRestore = useCallback(
    (versionId: string) => {
      if (!activePrompt) return;
      restoreVersion.mutate({ id: activePrompt.id, versionId });
    },
    [activePrompt, restoreVersion],
  );

  const handleTest = useCallback(
    async (variables: Record<string, string>): Promise<TestPromptResult | undefined> => {
      if (!activePrompt) return;
      const res = await testPrompt.mutateAsync({
        id: activePrompt.id,
        dto: { content: activePrompt.content, variables },
      });
      return (res as any)?.data;
    },
    [activePrompt, testPrompt],
  );

  return (
    <div className="flex flex-1 overflow-hidden">
      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="mx-auto w-full max-w-5xl px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tighter text-foreground">
              提示词管理
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              管理当前集使用的各类 AI 提示词模板
            </p>
          </div>

          {/* Category Tabs */}
          <div className="mb-8">
            <PromptCategoryTabs
              active={activeCategory}
              onChange={setActiveCategory}
            />
          </div>

          {/* Editor */}
          <PromptEditor
            prompt={activePrompt}
            onSave={handleSave}
            onReset={handleReset}
            onToggleCustom={handleToggleCustom}
            onTest={() => setTestDialogOpen(true)}
            isSaving={updatePrompt.isPending}
          />
        </div>
      </div>

      {/* Version History Sidebar */}
      {activePrompt && (
        <div className="w-72 shrink-0 border-l border-border bg-card/50 p-5 overflow-y-auto">
          <PromptVersionHistory
            versions={versions}
            currentVersion={activePrompt.version}
            onRestore={handleRestore}
            isRestoring={restoreVersion.isPending}
          />
        </div>
      )}

      {/* Test Dialog */}
      <PromptTestDialog
        open={testDialogOpen}
        onOpenChange={setTestDialogOpen}
        prompt={activePrompt}
        onTest={handleTest}
        isTesting={testPrompt.isPending}
      />
    </div>
  );
}
