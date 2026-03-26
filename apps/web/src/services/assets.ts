import { apiClient } from './api-client';
import type { Asset, AssetVersion, ApiResponse } from '@ai-comic/shared';

export interface CreateAssetDto {
  type: 'character' | 'scene' | 'prop';
  name: string;
  description?: string;
  imagePrompt?: string;
}

export interface UpdateAssetDto {
  name?: string;
  description?: string;
  imagePrompt?: string;
}

export const assetsApi = {
  getList: (episodeId: string, type?: string) =>
    apiClient.get(`/episodes/${episodeId}/assets`, { params: type ? { type } : {} }) as unknown as Promise<ApiResponse<Asset[]>>,

  getDetail: (id: string) =>
    apiClient.get(`/assets/${id}`) as unknown as Promise<ApiResponse<Asset>>,

  create: (episodeId: string, dto: CreateAssetDto) =>
    apiClient.post(`/episodes/${episodeId}/assets`, dto) as unknown as Promise<ApiResponse<Asset>>,

  update: (id: string, dto: UpdateAssetDto) =>
    apiClient.put(`/assets/${id}`, dto) as unknown as Promise<ApiResponse<Asset>>,

  delete: (id: string) =>
    apiClient.delete(`/assets/${id}`),

  generate: (id: string) =>
    apiClient.post(`/assets/${id}/generate`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  generateGrid: (id: string) =>
    apiClient.post(`/assets/${id}/generate-grid`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  upload: (id: string, formData: FormData) =>
    apiClient.post(`/assets/${id}/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as unknown as Promise<ApiResponse<Asset>>,

  confirm: (id: string) =>
    apiClient.put(`/assets/${id}/confirm`) as unknown as Promise<ApiResponse<Asset>>,

  batchGenerate: (ids: string[]) =>
    apiClient.post('/assets/batch-generate', { assetIds: ids }) as unknown as Promise<ApiResponse<{ taskIds: string[] }>>,

  getVersions: (id: string) =>
    apiClient.get(`/assets/${id}/versions`) as unknown as Promise<ApiResponse<AssetVersion[]>>,

  selectVersion: (id: string, versionId: string) =>
    apiClient.put(`/assets/${id}/versions/${versionId}/select`) as unknown as Promise<ApiResponse<Asset>>,
};
