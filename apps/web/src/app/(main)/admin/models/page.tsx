'use client';

import { useState, useCallback } from 'react';
import { Plus, Cpu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ConfirmDialog } from '@/components/shared/confirm-dialog';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { ModelConfigCard, ModelDialog } from '@/components/features/admin';
import type { AIModel, AIModelType, CreateAIModelDto, UpdateAIModelDto } from '@/services/admin';
import {
  useAdminModels,
  useCreateModel,
  useUpdateModel,
  useDeleteModel,
  useTestModelConnection,
  useSetDefaultModel,
  useToggleModelStatus,
} from '@/hooks/use-admin';

const modelTypes: { value: AIModelType; label: string }[] = [
  { value: 'text2text', label: '文生文' },
  { value: 'text2image', label: '文生图' },
  { value: 'image2video', label: '图生视频' },
  { value: 'tts', label: 'TTS 配音' },
  { value: 'image_understanding', label: '图像理解' },
];

export default function ModelsPage() {
  const [activeTab, setActiveTab] = useState<string>('text2text');
  const [dialogModel, setDialogModel] = useState<AIModel | null | 'create'>(null);
  const [deleteModel, setDeleteModel] = useState<AIModel | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [testResult, setTestResult] = useState<{
    id: string;
    success: boolean;
    latency: number;
    error?: string;
  } | null>(null);

  const { data: models, isLoading } = useAdminModels();
  const createMut = useCreateModel();
  const updateMut = useUpdateModel();
  const deleteMut = useDeleteModel();
  const testMut = useTestModelConnection();
  const setDefaultMut = useSetDefaultModel();
  const toggleMut = useToggleModelStatus();

  const handleSubmit = useCallback(
    async (data: CreateAIModelDto | { id: string; dto: UpdateAIModelDto }) => {
      if ('id' in data) {
        await updateMut.mutateAsync(data);
      } else {
        await createMut.mutateAsync(data);
      }
      setDialogModel(null);
    },
    [createMut, updateMut],
  );

  const handleTest = useCallback(
    async (model: AIModel) => {
      setTestingId(model.id);
      setTestResult(null);
      try {
        const res = await testMut.mutateAsync(model.id);
        const result = res.data;
        setTestResult({ id: model.id, ...result });
      } catch {
        setTestResult({ id: model.id, success: false, latency: 0, error: '请求失败' });
      } finally {
        setTestingId(null);
      }
    },
    [testMut],
  );

  const handleDelete = useCallback(async () => {
    if (!deleteModel) return;
    await deleteMut.mutateAsync(deleteModel.id);
    setDeleteModel(null);
  }, [deleteModel, deleteMut]);

  // Group models by type
  const modelsByType: Record<string, AIModel[]> = {};
  modelTypes.forEach(({ value }) => {
    modelsByType[value] = (models ?? []).filter((m) => m.type === value);
  });

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-['Space_Grotesk'] text-2xl font-bold text-foreground">
            AI 模型配置
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">管理 AI 模型连接和参数配置</p>
        </div>
        <Button
          onClick={() => setDialogModel('create')}
          leftIcon={<Plus className="h-4 w-4" />}
        >
          添加模型
        </Button>
      </div>

      {/* Tabs */}
      {isLoading ? (
        <LoadingSkeleton variant="list" />
      ) : (
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            {modelTypes.map(({ value, label }) => (
              <TabsTrigger key={value} value={value}>
                {label}
                {(modelsByType[value]?.length ?? 0) > 0 && (
                  <span className="ml-1.5 rounded-full bg-muted px-1.5 py-0.5 text-[10px]">
                    {modelsByType[value]?.length}
                  </span>
                )}
              </TabsTrigger>
            ))}
          </TabsList>

          {modelTypes.map(({ value, label }) => (
            <TabsContent key={value} value={value}>
              {(modelsByType[value]?.length ?? 0) === 0 ? (
                <EmptyState
                  icon={<Cpu className="h-8 w-8" />}
                  title={`暂无${label}模型`}
                  description="添加第一个模型来启用此功能"
                  action={{ label: '添加模型', onClick: () => setDialogModel('create') }}
                />
              ) : (
                <div className="space-y-4">
                  {(modelsByType[value] ?? []).map((model) => (
                    <ModelConfigCard
                      key={model.id}
                      model={model}
                      onEdit={(m) => setDialogModel(m)}
                      onDelete={setDeleteModel}
                      onTest={handleTest}
                      onSetDefault={(m) => setDefaultMut.mutate(m.id)}
                      onToggle={(m) => toggleMut.mutate({ id: m.id, enabled: !m.isEnabled })}
                      testingId={testingId}
                      testResult={testResult}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          ))}
        </Tabs>
      )}

      {/* Model Dialog */}
      <ModelDialog
        open={dialogModel !== null}
        onOpenChange={(v) => !v && setDialogModel(null)}
        model={dialogModel === 'create' ? null : (dialogModel as AIModel | null)}
        onSubmit={handleSubmit}
        loading={createMut.isPending || updateMut.isPending}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteModel}
        onOpenChange={(v) => !v && setDeleteModel(null)}
        title="删除模型"
        description={`确认删除模型 "${deleteModel?.name}" 吗？此操作不可撤销。`}
        confirmText="删除"
        onConfirm={handleDelete}
        variant="danger"
        loading={deleteMut.isPending}
      />
    </div>
  );
}
