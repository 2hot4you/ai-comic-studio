import { apiClient } from './api-client';
import type { ApiResponse } from '@ai-comic/shared';

export interface PromptTemplate {
  id: string;
  episodeId: string | null;
  category: PromptCategory;
  name: string;
  content: string;
  variables: PromptVariable[];
  isCustom: boolean;
  isGlobal: boolean;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export type PromptCategory = 
  | 'storyboard_generation'
  | 'character_image'
  | 'scene_image'
  | 'prop_image'
  | 'video_generation'
  | 'voiceover_generation'
  | 'style_inference'
  | 'script_rewrite';

export interface PromptVariable {
  key: string;
  label: string;
  description: string;
}

export interface PromptVersion {
  id: string;
  promptId: string;
  content: string;
  version: number;
  createdBy: string | null;
  createdAt: string;
}

export interface UpdatePromptDto {
  content?: string;
  isCustom?: boolean;
}

export interface TestPromptDto {
  content: string;
  variables: Record<string, string>;
}

export interface TestPromptResult {
  output: string;
  tokensUsed: number;
  durationMs: number;
}

export const promptsApi = {
  getList: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/prompts`) as unknown as Promise<ApiResponse<PromptTemplate[]>>,

  getDetail: (id: string) =>
    apiClient.get(`/prompts/${id}`) as unknown as Promise<ApiResponse<PromptTemplate>>,

  update: (id: string, dto: UpdatePromptDto) =>
    apiClient.put(`/prompts/${id}`, dto) as unknown as Promise<ApiResponse<PromptTemplate>>,

  resetToGlobal: (id: string) =>
    apiClient.put(`/prompts/${id}/reset`) as unknown as Promise<ApiResponse<PromptTemplate>>,

  getVersions: (id: string) =>
    apiClient.get(`/prompts/${id}/versions`) as unknown as Promise<ApiResponse<PromptVersion[]>>,

  restoreVersion: (id: string, versionId: string) =>
    apiClient.put(`/prompts/${id}/versions/${versionId}/restore`) as unknown as Promise<ApiResponse<PromptTemplate>>,

  test: (id: string, dto: TestPromptDto) =>
    apiClient.post(`/prompts/${id}/test`, dto) as unknown as Promise<ApiResponse<TestPromptResult>>,
};
