'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import {
  composeApi,
  type CompositionConfig,
  type ExportConfig,
  type UpdateTimelineDto,
} from '@/services/compose';

export function useComposition(episodeId: string) {
  return useQuery({
    queryKey: queryKeys.compositions.detail(episodeId),
    queryFn: () => composeApi.getComposition(episodeId),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function useTimeline(episodeId: string) {
  return useQuery({
    queryKey: [...queryKeys.compositions.detail(episodeId), 'timeline'],
    queryFn: () => composeApi.getTimeline(episodeId),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function useUpdateCompositionConfig(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (config: Partial<CompositionConfig>) =>
      composeApi.updateConfig(episodeId, config),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.compositions.detail(episodeId) });
    },
  });
}

export function useUpdateTimeline(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ trackType, dto }: { trackType: string; dto: UpdateTimelineDto }) =>
      composeApi.updateTimeline(episodeId, trackType, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.compositions.detail(episodeId) });
    },
  });
}

export function usePreviewComposition(episodeId: string) {
  return useMutation({
    mutationFn: () => composeApi.preview(episodeId),
  });
}

export function useExportComposition(episodeId: string) {
  return useMutation({
    mutationFn: (config: ExportConfig) =>
      composeApi.exportComposition(episodeId, config),
  });
}

export function useExportSequence(episodeId: string) {
  return useMutation({
    mutationFn: () => composeApi.exportSequence(episodeId),
  });
}

export function useExportSubtitles(episodeId: string) {
  return useMutation({
    mutationFn: (format: 'srt' | 'ass') =>
      composeApi.exportSubtitles(episodeId, format),
  });
}

export function useUploadBgm(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) => composeApi.uploadBgm(episodeId, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.compositions.detail(episodeId) });
    },
  });
}

export function useExportHistory(episodeId: string) {
  return useQuery({
    queryKey: [...queryKeys.compositions.detail(episodeId), 'exports'],
    queryFn: () => composeApi.getExportHistory(episodeId),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}
