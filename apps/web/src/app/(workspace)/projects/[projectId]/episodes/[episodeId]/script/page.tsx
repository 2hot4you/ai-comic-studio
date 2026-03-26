'use client';

import { useState, useCallback, useEffect, useRef } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace.store';
import { useScript, useSaveScript, useGenerateStoryboard, useConfirmStoryboard } from '@/hooks/use-script';
import { ScriptConfigPanel } from '@/components/features/script/script-config-panel';
import { ScriptEditor } from '@/components/features/script/script-editor';
import { StoryboardPreview } from '@/components/features/script/storyboard-preview';
import type { StoryboardGenerateResult } from '@/services/scripts';

export default function ScriptPage() {
  const params = useParams<{ projectId: string; episodeId: string }>();
  const router = useRouter();
  const { currentProjectId, currentEpisodeId } = useWorkspaceStore();

  const episodeId = params.episodeId || currentEpisodeId || '';
  const projectId = params.projectId || currentProjectId || '';

  // Script content state
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);

  // Config state
  const [title, setTitle] = useState('');
  const [creationMode, setCreationMode] = useState<'standard' | 'advanced'>('standard');
  const [language, setLanguage] = useState('zh-CN');
  const [aspectRatio, setAspectRatio] = useState('16:9');
  const [targetDuration, setTargetDuration] = useState(60);
  const [selectedModel, setSelectedModel] = useState('claude-3.5-sonnet');
  const [visualStyle, setVisualStyle] = useState('anime');
  const [customStyleDesc, setCustomStyleDesc] = useState('');

  // Storyboard preview
  const [previewOpen, setPreviewOpen] = useState(false);
  const [storyboardResult, setStoryboardResult] = useState<StoryboardGenerateResult | null>(null);

  // Queries
  const { data: script } = useScript(episodeId);
  const saveScript = useSaveScript(episodeId);
  const generateStoryboard = useGenerateStoryboard(episodeId);
  const confirmStoryboard = useConfirmStoryboard(episodeId);

  // Load script content on mount
  useEffect(() => {
    if (script) {
      setContent(script.contentText || script.content || '');
    }
  }, [script]);

  // Word count
  const wordCount = content.replace(/\s/g, '').length;

  // Auto-save timer
  const saveTimerRef = useRef<NodeJS.Timeout | null>(null);
  const lastContentRef = useRef(content);

  useEffect(() => {
    if (content === lastContentRef.current) return;
    lastContentRef.current = content;

    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      setIsSaving(true);
      try {
        await saveScript.mutateAsync({ content, contentText: content });
        setLastSavedAt(
          new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' }),
        );
      } catch {
        // silent fail
      } finally {
        setIsSaving(false);
      }
    }, 30000); // 30 second auto-save

    return () => {
      if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    };
  }, [content]); // eslint-disable-line react-hooks/exhaustive-deps

  // Generate storyboard
  const handleGenerate = useCallback(async () => {
    try {
      // Save first
      await saveScript.mutateAsync({ content, contentText: content });
      const res = await generateStoryboard.mutateAsync();
      setStoryboardResult(res.data);
      setPreviewOpen(true);
    } catch (err) {
      console.error('Failed to generate storyboard:', err);
    }
  }, [content, saveScript, generateStoryboard]);

  // Confirm storyboard
  const handleConfirm = useCallback(
    async (data: StoryboardGenerateResult) => {
      try {
        await confirmStoryboard.mutateAsync(data);
        setPreviewOpen(false);
        // Navigate to assets page
        router.push(`/projects/${projectId}/episodes/${episodeId}/assets`);
      } catch (err) {
        console.error('Failed to confirm storyboard:', err);
      }
    },
    [confirmStoryboard, router, projectId, episodeId],
  );

  return (
    <div className="flex h-full flex-1 overflow-hidden">
      {/* Config Panel */}
      <ScriptConfigPanel
        title={title}
        onTitleChange={setTitle}
        creationMode={creationMode}
        onCreationModeChange={setCreationMode}
        language={language}
        onLanguageChange={setLanguage}
        aspectRatio={aspectRatio}
        onAspectRatioChange={setAspectRatio}
        targetDuration={targetDuration}
        onTargetDurationChange={setTargetDuration}
        selectedModel={selectedModel}
        onModelChange={setSelectedModel}
        visualStyle={visualStyle}
        onVisualStyleChange={setVisualStyle}
        customStyleDesc={customStyleDesc}
        onCustomStyleDescChange={setCustomStyleDesc}
        onGenerate={handleGenerate}
        isGenerating={generateStoryboard.isPending}
      />

      {/* Script Editor */}
      <ScriptEditor
        content={content}
        onContentChange={setContent}
        isSaving={isSaving}
        lastSavedAt={lastSavedAt}
        wordCount={wordCount}
      />

      {/* Storyboard Preview Dialog */}
      <StoryboardPreview
        open={previewOpen}
        onOpenChange={setPreviewOpen}
        result={storyboardResult}
        onConfirm={handleConfirm}
        onRegenerate={handleGenerate}
        isConfirming={confirmStoryboard.isPending}
      />
    </div>
  );
}
