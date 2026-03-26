import { apiClient } from './api-client';
import type { Asset, AssetType, ApiResponse, PaginatedData } from '@ai-comic/shared';

export interface GlobalAssetListParams {
  page?: number;
  pageSize?: number;
  type?: AssetType;
  search?: string;
  projectId?: string;
  tags?: string[];
  sort?: string;
  order?: 'asc' | 'desc';
}

export interface GlobalAssetStats {
  character: number;
  scene: number;
  prop: number;
}

export interface AssetUsageRecord {
  projectId: string;
  projectName: string;
  episodeId: string;
  episodeName: string;
  storyboardCount: number;
}

export interface UpdateGlobalAssetDto {
  name?: string;
  description?: string;
  imagePrompt?: string;
  tags?: string[];
}

export const globalAssetsApi = {
  getList: (params: GlobalAssetListParams) =>
    apiClient.get('/asset-library', { params }) as unknown as Promise<ApiResponse<PaginatedData<Asset>>>,

  getStats: () =>
    apiClient.get('/asset-library/stats') as unknown as Promise<ApiResponse<GlobalAssetStats>>,

  getDetail: (id: string) =>
    apiClient.get(`/asset-library/${id}`) as unknown as Promise<ApiResponse<Asset>>,

  update: (id: string, dto: UpdateGlobalAssetDto) =>
    apiClient.put(`/asset-library/${id}`, dto) as unknown as Promise<ApiResponse<Asset>>,

  delete: (id: string) =>
    apiClient.delete(`/asset-library/${id}`),

  getUsage: (id: string) =>
    apiClient.get(`/asset-library/${id}/usage`) as unknown as Promise<ApiResponse<AssetUsageRecord[]>>,

  addTags: (id: string, tags: string[]) =>
    apiClient.post(`/asset-library/${id}/tags`, { tags }) as unknown as Promise<ApiResponse<Asset>>,

  removeTags: (id: string, tags: string[]) =>
    apiClient.delete(`/asset-library/${id}/tags`, { data: { tags } }) as unknown as Promise<ApiResponse<Asset>>,

  batchAddTags: (ids: string[], tags: string[]) =>
    apiClient.post('/asset-library/batch-tags', { assetIds: ids, tags }),

  batchDelete: (ids: string[]) =>
    apiClient.post('/asset-library/batch-delete', { assetIds: ids }),

  upload: (formData: FormData) =>
    apiClient.post('/asset-library/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as unknown as Promise<ApiResponse<Asset>>,
};
