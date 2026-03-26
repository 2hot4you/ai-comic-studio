'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import {
  storyboardsApi,
  type UpdateStoryboardDto,
  type CreateStoryboardDto,
} from '@/services/storyboards';

export function useStoryboards(episodeId: string) {
  return useQuery({
    queryKey: queryKeys.storyboards.list(episodeId),
    queryFn: () => storyboardsApi.getList(episodeId),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function useUpdateStoryboard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdateStoryboardDto }) =>
      storyboardsApi.update(id, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storyboards'] });
    },
  });
}

export function useDeleteStoryboard() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => storyboardsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['storyboards'] });
    },
  });
}

export function useCreateStoryboard(episodeId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (dto: CreateStoryboardDto) =>
      storyboardsApi.create(episodeId, dto),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.storyboards.list(episodeId) });
    },
  });
}

export function useGenerateVideo() {
  return useMutation({
    mutationFn: (id: string) => storyboardsApi.generateVideo(id),
  });
}

export function useGenerateVoiceover() {
  return useMutation({
    mutationFn: (id: string) => storyboardsApi.generateVoiceover(id),
  });
}

export function useBatchGenerateVideo() {
  return useMutation({
    mutationFn: ({ episodeId, options }: { episodeId: string; options?: { videoModelId?: string; defaultPrompt?: string } }) =>
      storyboardsApi.batchGenerateVideo(episodeId, options),
  });
}
