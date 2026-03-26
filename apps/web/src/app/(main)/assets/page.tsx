'use client';

import { useState, useCallback } from 'react';
import { Image as ImageIcon, Tag } from 'lucide-react';
import type { Asset } from '@ai-comic/shared';
import { DEFAULT_PAGE_SIZE } from '@/lib/constants';
import {
  useGlobalAssets,
  useGlobalAssetStats,
  useGlobalAssetUsage,
  useDeleteGlobalAsset,
  useAddAssetTags,
  useRemoveAssetTags,
} from '@/hooks/use-global-assets';
import { SearchInput } from '@/components/shared/search-input';
import { Pagination } from '@/components/shared/pagination';
import { LoadingSkeleton } from '@/components/shared/loading-skeleton';
import { EmptyState } from '@/components/shared/empty-state';
import { cn } from '@/lib/cn';
import {
  AssetStatsCards,
  GlobalAssetCard,
  AssetDetailDialog,
} from '@/components/features/global-assets';

const ASSET_TAGS = ['主角', '配角', '反派', '室内', '室外', '城市', '自然', '武器', '载具', '食物'];

export default function AssetsPage() {
  // Filters
  const [page, setPage] = useState(1);
  const [activeType, setActiveType] = useState('character');
  const [search, setSearch] = useState('');
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  // Detail dialog
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);

  // Queries
  const { data: stats } = useGlobalAssetStats();
  const { data: assetsData, isLoading } = useGlobalAssets({
    page,
    pageSize: DEFAULT_PAGE_SIZE,
    type: activeType as 'character' | 'scene' | 'prop',
    search: search || undefined,
    tags: selectedTags.length > 0 ? selectedTags : undefined,
  });

  const { data: usage } = useGlobalAssetUsage(selectedAsset?.id ?? '');

  // Mutations
  const deleteMut = useDeleteGlobalAsset();
  const addTagsMut = useAddAssetTags();
  const removeTagsMut = useRemoveAssetTags();

  // Handlers
  const handleTypeChange = useCallback((type: string) => {
    setActiveType(type);
    setPage(1);
  }, []);

  const handleSearch = useCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, []);

  const handleTagToggle = useCallback((tag: string) => {
    setSelectedTags((prev) => {
      const next = prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag];
      return next;
    });
    setPage(1);
  }, []);

  const handleAssetClick = useCallback((asset: Asset) => {
    setSelectedAsset(asset);
  }, []);

  const handleAddTag = useCallback(
    (tag: string) => {
      if (!selectedAsset) return;
      addTagsMut.mutate({ id: selectedAsset.id, tags: [tag] });
    },
    [selectedAsset, addTagsMut],
  );

  const handleRemoveTag = useCallback(
    (tag: string) => {
      if (!selectedAsset) return;
      removeTagsMut.mutate({ id: selectedAsset.id, tags: [tag] });
    },
    [selectedAsset, removeTagsMut],
  );

  const handleDelete = useCallback(() => {
    if (!selectedAsset) return;
    deleteMut.mutate(selectedAsset.id, {
      onSuccess: () => setSelectedAsset(null),
    });
  }, [selectedAsset, deleteMut]);

  const assets = assetsData?.data ?? [];
  const total = assetsData?.total ?? 0;

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-6 py-8">
      {/* 标题 */}
      <div>
        <h1 className="font-['Space_Grotesk'] text-3xl font-bold tracking-tight text-foreground">
          全局资产库
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          管理所有项目共享的角色、场景和道具资产
        </p>
      </div>

      {/* 类型统计卡片（同时作为 Tab 切换） */}
      <AssetStatsCards
        stats={stats}
        activeType={activeType}
        onTypeChange={handleTypeChange}
      />

      {/* 工具栏：搜索 + 标签筛选 */}
      <div className="space-y-3">
        <div className="flex items-center gap-4">
          <SearchInput
            value={search}
            onChange={handleSearch}
            placeholder="搜索资产名称..."
            className="w-80"
          />
          <div className="text-sm text-muted-foreground">
            共 {total} 个资产
          </div>
        </div>

        {/* 标签筛选 */}
        <div className="flex flex-wrap items-center gap-2">
          <Tag className="h-4 w-4 text-muted-foreground" />
          {ASSET_TAGS.map((tag) => {
            const isActive = selectedTags.includes(tag);
            return (
              <button
                key={tag}
                onClick={() => handleTagToggle(tag)}
                className={cn(
                  'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors',
                  isActive
                    ? 'border-accent bg-accent/15 text-accent'
                    : 'border-border text-muted-foreground hover:border-accent/40 hover:text-foreground',
                )}
              >
                {tag}
              </button>
            );
          })}
          {selectedTags.length > 0 && (
            <button
              onClick={() => { setSelectedTags([]); setPage(1); }}
              className="text-xs text-muted-foreground underline hover:text-foreground"
            >
              清除筛选
            </button>
          )}
        </div>
      </div>

      {/* 资产卡片网格 */}
      {isLoading ? (
        <LoadingSkeleton variant="card-grid" />
      ) : assets.length === 0 ? (
        <EmptyState
          icon={<ImageIcon className="h-8 w-8" />}
          title="暂无资产"
          description={search || selectedTags.length > 0 ? '没有找到匹配的资产，试试调整筛选条件' : '该类型下暂无资产'}
        />
      ) : (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {assets.map((asset) => (
            <GlobalAssetCard
              key={asset.id}
              asset={asset}
              onClick={handleAssetClick}
            />
          ))}
        </div>
      )}

      {/* 分页 */}
      {total > DEFAULT_PAGE_SIZE && (
        <Pagination
          page={page}
          pageSize={DEFAULT_PAGE_SIZE}
          total={total}
          onPageChange={setPage}
        />
      )}

      {/* 资产详情弹窗 */}
      <AssetDetailDialog
        asset={selectedAsset}
        usage={usage ?? []}
        onClose={() => setSelectedAsset(null)}
        onAddTag={handleAddTag}
        onRemoveTag={handleRemoveTag}
        onDelete={handleDelete}
      />
    </div>
  );
}
