'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import { scriptsApi, type StoryboardGenerateResult } from '@/services/scripts';

export function useScript(episodeId: string) {
  return useQuery({
    queryKey: queryKeys.scripts.detail(episodeId),
    queryFn: () => scriptsApi.get(episodeId),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function useSaveScript(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: { content: string; contentText: string }) =>
      scriptsApi.save(episodeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.scripts.detail(episodeId) });
    },
  });
}

export function useGenerateStoryboard(episodeId: string) {
  return useMutation({
    mutationFn: () => scriptsApi.generateStoryboard(episodeId),
    // Don't invalidate automatically - let the UI handle the preview flow
  });
}

export function useConfirmStoryboard(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (data: StoryboardGenerateResult) =>
      scriptsApi.confirmStoryboard(episodeId, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storyboards.list(episodeId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.assets.list(episodeId) });
    },
  });
}
