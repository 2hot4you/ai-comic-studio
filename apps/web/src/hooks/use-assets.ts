'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import { assetsApi, type CreateAssetDto, type UpdateAssetDto } from '@/services/assets';
import type { AssetType } from '@ai-comic/shared';

export function useAssets(episodeId: string, type?: AssetType) {
  return useQuery({
    queryKey: queryKeys.assets.list(episodeId, type),
    queryFn: () => assetsApi.getList(episodeId, type),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function useAssetDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.assets.detail(id),
    queryFn: () => assetsApi.getDetail(id),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function useAssetVersions(id: string) {
  return useQuery({
    queryKey: queryKeys.assets.versions(id),
    queryFn: () => assetsApi.getVersions(id),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function useCreateAsset(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateAssetDto) => assetsApi.create(episodeId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.list(episodeId) });
    },
  });
}

export function useUpdateAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateAssetDto }) =>
      assetsApi.update(id, dto),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
  });
}

export function useGenerateAsset() {
  return useMutation({
    mutationFn: (id: string) => assetsApi.generate(id),
  });
}

export function useUploadAssetImage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: string; formData: FormData }) =>
      assetsApi.upload(id, formData),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
  });
}

export function useConfirmAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assetsApi.confirm(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
  });
}

export function useSelectAssetVersion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, versionId }: { id: string; versionId: string }) =>
      assetsApi.selectVersion(id, versionId),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.versions(id) });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
  });
}

export function useDeleteAsset() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => assetsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
    },
  });
}
