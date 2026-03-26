import { apiClient } from './api-client';
import type { Storyboard, ApiResponse } from '@ai-comic/shared';

export interface UpdateStoryboardDto {
  sceneDescription?: string;
  cameraMovement?: string;
  dialogue?: { speaker: string; text: string }[];
  actionDescription?: string;
  duration?: number;
  videoModelId?: string;
  videoConfig?: Record<string, unknown>;
  voiceoverConfig?: Record<string, unknown>;
  assetIds?: string[];
}

export interface CreateStoryboardDto {
  sceneDescription?: string;
  cameraMovement?: string;
  dialogue?: { speaker: string; text: string }[];
  actionDescription?: string;
  duration?: number;
  insertAfter?: number; // sortOrder after which to insert
}

export interface StoryboardWithAssets extends Storyboard {
  assets?: {
    id: string;
    assetId: string;
    asset: {
      id: string;
      name: string;
      type: string;
      currentImageUrl: string | null;
      status: string;
    };
  }[];
}

export const storyboardsApi = {
  getList: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/storyboards`) as unknown as Promise<ApiResponse<StoryboardWithAssets[]>>,

  update: (id: string, dto: UpdateStoryboardDto) =>
    apiClient.put(`/storyboards/${id}`, dto) as unknown as Promise<ApiResponse<Storyboard>>,

  delete: (id: string) =>
    apiClient.delete(`/storyboards/${id}`),

  create: (episodeId: string, dto: CreateStoryboardDto) =>
    apiClient.post(`/episodes/${episodeId}/storyboards`, dto) as unknown as Promise<ApiResponse<Storyboard>>,

  sort: (episodeId: string, data: { storyboardIds: string[] }) =>
    apiClient.put(`/episodes/${episodeId}/storyboards/sort`, data) as unknown as Promise<ApiResponse<void>>,

  generateVideo: (id: string) =>
    apiClient.post(`/storyboards/${id}/generate-video`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  generateVoiceover: (id: string) =>
    apiClient.post(`/storyboards/${id}/generate-voiceover`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  batchGenerateVideo: (episodeId: string, options?: { videoModelId?: string; defaultPrompt?: string }) =>
    apiClient.post(`/episodes/${episodeId}/batch-generate-videos`, options ?? {}) as unknown as Promise<ApiResponse<{ taskIds: string[] }>>,
};
