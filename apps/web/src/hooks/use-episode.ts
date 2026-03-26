'use client';

import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import { episodesApi } from '@/services/episodes';
import type { Episode } from '@ai-comic/shared';

export function useEpisode(episodeId: string) {
  return useQuery({
    queryKey: queryKeys.episodes.detail(episodeId),
    queryFn: () => episodesApi.update(episodeId, {}), // GET via update with empty body (or dedicated GET)
    select: (res) => res.data,
    enabled: !!episodeId,
  });
}

export function useUpdateEpisode() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: Partial<Episode> }) =>
      episodesApi.update(id, data),
    onSuccess: (_d, { id }) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.episodes.detail(id) });
    },
  });
}
