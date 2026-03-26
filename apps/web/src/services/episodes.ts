import { apiClient } from './api-client';
import type { Season, Episode, ApiResponse } from '@ai-comic/shared';

export interface CreateSeasonDto {
  name: string;
}

export interface CreateEpisodeDto {
  title: string;
}

export const seasonsApi = {
  getList: (projectId: string) =>
    apiClient.get<ApiResponse<Season[]>>(`/projects/${projectId}/seasons`) as unknown as Promise<ApiResponse<Season[]>>,

  create: (projectId: string, dto: CreateSeasonDto) =>
    apiClient.post<ApiResponse<Season>>(`/projects/${projectId}/seasons`, dto) as unknown as Promise<ApiResponse<Season>>,

  update: (id: string, dto: Partial<CreateSeasonDto>) =>
    apiClient.put<ApiResponse<Season>>(`/seasons/${id}`, dto) as unknown as Promise<ApiResponse<Season>>,

  delete: (id: string) =>
    apiClient.delete(`/seasons/${id}`),
};

export const episodesApi = {
  create: (seasonId: string, dto: CreateEpisodeDto) =>
    apiClient.post<ApiResponse<Episode>>(`/seasons/${seasonId}/episodes`, dto) as unknown as Promise<ApiResponse<Episode>>,

  update: (id: string, dto: Partial<Episode>) =>
    apiClient.put<ApiResponse<Episode>>(`/episodes/${id}`, dto) as unknown as Promise<ApiResponse<Episode>>,

  delete: (id: string) =>
    apiClient.delete(`/episodes/${id}`),
};
