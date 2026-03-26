import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import {
  globalAssetsApi,
  type GlobalAssetListParams,
  type UpdateGlobalAssetDto,
} from '@/services/global-assets';
import { toastSuccess, toastError } from '@/stores/toast.store';

export function useGlobalAssets(params: GlobalAssetListParams = {}) {
  return useQuery({
    queryKey: queryKeys.assets.library(params as Record<string, unknown>),
    queryFn: () => globalAssetsApi.getList(params),
    select: (res) => res.data,
  });
}

export function useGlobalAssetStats() {
  return useQuery({
    queryKey: ['assets', 'library-stats'],
    queryFn: () => globalAssetsApi.getStats(),
    select: (res) => res.data,
  });
}

export function useGlobalAssetDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.assets.detail(id),
    queryFn: () => globalAssetsApi.getDetail(id),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function useGlobalAssetUsage(id: string) {
  return useQuery({
    queryKey: ['assets', 'usage', id],
    queryFn: () => globalAssetsApi.getUsage(id),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function useUpdateGlobalAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateGlobalAssetDto }) =>
      globalAssetsApi.update(id, dto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      toastSuccess('资产已更新');
    },
    onError: () => toastError('更新失败'),
  });
}

export function useDeleteGlobalAsset() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => globalAssetsApi.delete(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      toastSuccess('资产已删除');
    },
    onError: () => toastError('删除失败'),
  });
}

export function useAddAssetTags() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tags }: { id: string; tags: string[] }) =>
      globalAssetsApi.addTags(id, tags),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
      toastSuccess('标签已添加');
    },
    onError: () => toastError('添加标签失败'),
  });
}

export function useRemoveAssetTags() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, tags }: { id: string; tags: string[] }) =>
      globalAssetsApi.removeTags(id, tags),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['assets'] });
    },
    onError: () => toastError('移除标签失败'),
  });
}
