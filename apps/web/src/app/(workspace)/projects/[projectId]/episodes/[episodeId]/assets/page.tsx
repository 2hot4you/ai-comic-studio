'use client';

import { useState, useCallback } from 'react';
import { useParams } from 'next/navigation';
import { useWorkspaceStore } from '@/stores/workspace.store';
import {
  useAssets,
  useAssetVersions,
  useGenerateAsset,
  useUploadAssetImage,
  useConfirmAsset,
  useUpdateAsset,
  useCreateAsset,
  useDeleteAsset,
  useSelectAssetVersion,
} from '@/hooks/use-assets';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { EmptyState } from '@/components/shared/empty-state';
import { AssetCard } from '@/components/features/assets/asset-card';
import { AssetDetailPanel } from '@/components/features/assets/asset-detail-panel';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import type { Asset, AssetType } from '@ai-comic/shared';
import { Plus, Library, Drama, Image as ImageIcon, Package2 } from 'lucide-react';

export default function AssetsPage() {
  const params = useParams<{ projectId: string; episodeId: string }>();
  const { currentEpisodeId } = useWorkspaceStore();
  const episodeId = params.episodeId || currentEpisodeId || '';

  const [activeTab, setActiveTab] = useState<AssetType>('character');
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [newAssetName, setNewAssetName] = useState('');

  // Queries
  const { data: allAssets = [] } = useAssets(episodeId);
  const { data: versions = [] } = useAssetVersions(selectedAsset?.id || '');

  // Mutations
  const generateAsset = useGenerateAsset();
  const uploadAssetImage = useUploadAssetImage();
  const confirmAsset = useConfirmAsset();
  const updateAsset = useUpdateAsset();
  const createAsset = useCreateAsset(episodeId);
  const deleteAsset = useDeleteAsset();
  const selectVersion = useSelectAssetVersion();

  // Filter assets by type
  const characters = allAssets.filter((a) => a.type === 'character');
  const scenes = allAssets.filter((a) => a.type === 'scene');
  const props = allAssets.filter((a) => a.type === 'prop');
  const currentAssets = activeTab === 'character' ? characters : activeTab === 'scene' ? scenes : props;

  // Progress
  const confirmedCount = allAssets.filter((a) => a.status === 'confirmed').length;
  const totalCount = allAssets.length;

  // Handlers
  const handleGenerate = useCallback(
    (id: string) => generateAsset.mutate(id),
    [generateAsset],
  );

  const handleUpload = useCallback(
    (id: string) => {
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      input.onchange = (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const formData = new FormData();
          formData.append('file', file);
          uploadAssetImage.mutate({ id, formData });
        }
      };
      input.click();
    },
    [uploadAssetImage],
  );

  const handleConfirm = useCallback(
    (id: string) => confirmAsset.mutate(id),
    [confirmAsset],
  );

  const handleDelete = useCallback(
    (id: string) => {
      if (confirm('确定要删除此资产吗？')) {
        deleteAsset.mutate(id);
        if (selectedAsset?.id === id) setSelectedAsset(null);
      }
    },
    [deleteAsset, selectedAsset],
  );

  const handleAddAsset = useCallback(async () => {
    if (!newAssetName.trim()) return;
    await createAsset.mutateAsync({
      type: activeTab,
      name: newAssetName.trim(),
    });
    setNewAssetName('');
    setAddDialogOpen(false);
  }, [createAsset, activeTab, newAssetName]);

  const handleUploadFile = useCallback(
    (id: string, file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      uploadAssetImage.mutate({ id, formData });
    },
    [uploadAssetImage],
  );

  return (
    <div className="flex h-full flex-1 overflow-hidden">
      {/* Main Content */}
      <div className="flex flex-1 flex-col overflow-y-auto">
        <div className="mx-auto w-full max-w-6xl px-8 py-8">
          {/* Page Header */}
          <div className="mb-8 flex items-end justify-between">
            <div>
              <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tighter text-foreground">
                角色与场景
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                管理当前集的角色、场景和道具资产
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Library className="h-4 w-4" />
                从资产库导入
              </Button>
            </div>
          </div>

          {/* Tabs */}
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as AssetType)}>
            <div className="mb-6 flex items-center justify-between border-b border-border">
              <TabsList className="bg-transparent p-0">
                <TabsTrigger
                  value="character"
                  className="rounded-none border-b-2 border-transparent px-4 pb-3 data-[state=active]:border-accent data-[state=active]:text-accent"
                >
                  <Drama className="mr-1.5 h-4 w-4" />
                  角色
                  <Badge variant="secondary" className="ml-2">{characters.length}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="scene"
                  className="rounded-none border-b-2 border-transparent px-4 pb-3 data-[state=active]:border-accent data-[state=active]:text-accent"
                >
                  <ImageIcon className="mr-1.5 h-4 w-4" />
                  场景
                  <Badge variant="secondary" className="ml-2">{scenes.length}</Badge>
                </TabsTrigger>
                <TabsTrigger
                  value="prop"
                  className="rounded-none border-b-2 border-transparent px-4 pb-3 data-[state=active]:border-accent data-[state=active]:text-accent"
                >
                  <Package2 className="mr-1.5 h-4 w-4" />
                  道具
                  <Badge variant="secondary" className="ml-2">{props.length}</Badge>
                </TabsTrigger>
              </TabsList>

              <div className="flex items-center gap-4 pb-3">
                <span className="text-xs text-muted-foreground">
                  确认进度: <span className="font-bold text-foreground">{confirmedCount}/{totalCount}</span>
                </span>
                <Button size="sm" onClick={() => setAddDialogOpen(true)}>
                  <Plus className="h-4 w-4" />
                  添加资产
                </Button>
              </div>
            </div>

            {/* Asset Grid */}
            <TabsContent value={activeTab}>
              {currentAssets.length === 0 ? (
                <EmptyState
                  icon={<Drama className="h-8 w-8" />}
                  title="暂无资产"
                  description="在剧本页面生成分镜后，资产会自动出现在这里"
                  action={{
                    label: '手动添加',
                    onClick: () => setAddDialogOpen(true),
                  }}
                />
              ) : (
                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                  {currentAssets.map((asset) => (
                    <AssetCard
                      key={asset.id}
                      asset={asset}
                      onClick={setSelectedAsset}
                      onGenerate={handleGenerate}
                      onUpload={handleUpload}
                      onConfirm={handleConfirm}
                      onDelete={handleDelete}
                    />
                  ))}
                </div>
              )}
            </TabsContent>
          </Tabs>
        </div>
      </div>

      {/* Detail Panel */}
      {selectedAsset && (
        <AssetDetailPanel
          asset={selectedAsset}
          versions={versions}
          onClose={() => setSelectedAsset(null)}
          onNameChange={(id, name) => updateAsset.mutate({ id, dto: { name } })}
          onDescChange={(id, description) => updateAsset.mutate({ id, dto: { description } })}
          onPromptChange={(id, imagePrompt) => updateAsset.mutate({ id, dto: { imagePrompt } })}
          onGenerate={handleGenerate}
          onUploadFile={handleUploadFile}
          onConfirm={handleConfirm}
          onSelectVersion={(id, versionId) => selectVersion.mutate({ id, versionId })}
          isGenerating={generateAsset.isPending}
        />
      )}

      {/* Add Asset Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>
              添加{activeTab === 'character' ? '角色' : activeTab === 'scene' ? '场景' : '道具'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3">
            <Input
              label="名称"
              value={newAssetName}
              onChange={(e) => setNewAssetName(e.target.value)}
              placeholder={`输入${activeTab === 'character' ? '角色' : activeTab === 'scene' ? '场景' : '道具'}名称`}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleAddAsset} loading={createAsset.isPending}>
              添加
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
