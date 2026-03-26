import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/queries/query-keys';
import {
  seasonsApi,
  episodesApi,
  type CreateSeasonDto,
  type CreateEpisodeDto,
} from '@/services/episodes';

export function useSeasons(projectId: string) {
  return useQuery({
    queryKey: queryKeys.seasons.list(projectId),
    queryFn: () => seasonsApi.getList(projectId),
    select: (res) => res.data,
    enabled: !!projectId,
  });
}

export function useCreateSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      projectId,
      dto,
    }: {
      projectId: string;
      dto: CreateSeasonDto;
    }) => seasonsApi.create(projectId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.seasons.list(variables.projectId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.stats(variables.projectId),
      });
    },
  });
}

export function useUpdateSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      dto,
    }: {
      id: string;
      projectId: string;
      dto: Partial<CreateSeasonDto>;
    }) => seasonsApi.update(id, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.seasons.list(variables.projectId),
      });
    },
  });
}

export function useDeleteSeason() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; projectId: string }) =>
      seasonsApi.delete(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.seasons.list(variables.projectId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.stats(variables.projectId),
      });
    },
  });
}

export function useCreateEpisode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      seasonId,
      dto,
    }: {
      seasonId: string;
      projectId: string;
      dto: CreateEpisodeDto;
    }) => episodesApi.create(seasonId, dto),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.seasons.list(variables.projectId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.stats(variables.projectId),
      });
    },
  });
}

export function useDeleteEpisode() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id }: { id: string; projectId: string }) =>
      episodesApi.delete(id),
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.seasons.list(variables.projectId),
      });
      queryClient.invalidateQueries({
        queryKey: queryKeys.projects.stats(variables.projectId),
      });
    },
  });
}
