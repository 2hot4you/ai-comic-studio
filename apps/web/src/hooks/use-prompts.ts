'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import { promptsApi, type UpdatePromptDto, type TestPromptDto } from '@/services/prompts';

export function usePrompts(episodeId: string) {
  return useQuery({
    queryKey: queryKeys.prompts.list(episodeId),
    queryFn: () => promptsApi.getList(episodeId),
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function usePromptDetail(id: string) {
  return useQuery({
    queryKey: queryKeys.prompts.detail(id),
    queryFn: () => promptsApi.getDetail(id),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function usePromptVersions(id: string) {
  return useQuery({
    queryKey: queryKeys.prompts.versions(id),
    queryFn: () => promptsApi.getVersions(id),
    select: (res) => res.data,
    enabled: !!id,
  });
}

export function useUpdatePrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: UpdatePromptDto }) =>
      promptsApi.update(id, dto),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.prompts.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
    },
  });
}

export function useResetPrompt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => promptsApi.resetToGlobal(id),
    onSuccess: (_data, id) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.prompts.detail(id) });
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
    },
  });
}

export function useRestorePromptVersion() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, versionId }: { id: string; versionId: string }) =>
      promptsApi.restoreVersion(id, versionId),
    onSuccess: (_data, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.prompts.detail(id) });
      queryClient.invalidateQueries({ queryKey: queryKeys.prompts.versions(id) });
      queryClient.invalidateQueries({ queryKey: ['prompts'] });
    },
  });
}

export function useTestPrompt() {
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: TestPromptDto }) =>
      promptsApi.test(id, dto),
  });
}
