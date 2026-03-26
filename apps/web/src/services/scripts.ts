import { apiClient } from './api-client';
import type { ApiResponse } from '@ai-comic/shared';

export interface Script {
  id: string;
  episodeId: string;
  content: string | null;
  contentText: string | null;
  wordCount: number;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface ScriptVersion {
  id: string;
  scriptId: string;
  content: string;
  contentText: string | null;
  wordCount: number;
  version: number;
  createdBy: string | null;
  createdAt: string;
}

export interface StoryboardGenerateResult {
  storyboards: {
    order: number;
    sceneDescription: string;
    cameraMovement: string;
    dialogue: { speaker: string; text: string }[];
    actionDescription: string;
    duration: number;
    characters: string[];
    scenes: string[];
    props: string[];
  }[];
  characters: { name: string; description: string; imagePrompt: string }[];
  scenes: { name: string; description: string; imagePrompt: string }[];
  props: { name: string; description: string; imagePrompt: string }[];
}

export const scriptsApi = {
  get: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/script`) as unknown as Promise<ApiResponse<Script>>,

  save: (episodeId: string, data: { content: string; contentText: string }) =>
    apiClient.put(`/episodes/${episodeId}/script`, data) as unknown as Promise<ApiResponse<Script>>,

  importFile: (episodeId: string, formData: FormData) =>
    apiClient.post(`/episodes/${episodeId}/script/import`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as unknown as Promise<ApiResponse<Script>>,

  getVersions: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/script/versions`) as unknown as Promise<ApiResponse<ScriptVersion[]>>,

  restoreVersion: (episodeId: string, versionId: string) =>
    apiClient.put(`/episodes/${episodeId}/script/restore/${versionId}`) as unknown as Promise<ApiResponse<Script>>,

  aiRewrite: (episodeId: string, data: { text: string; action: string; selection?: string }) =>
    apiClient.post(`/episodes/${episodeId}/script/ai-rewrite`, data) as unknown as Promise<ApiResponse<{ text: string }>>,

  generateStoryboard: (episodeId: string) =>
    apiClient.post(`/episodes/${episodeId}/storyboard/generate`) as unknown as Promise<ApiResponse<StoryboardGenerateResult>>,

  confirmStoryboard: (episodeId: string, data: StoryboardGenerateResult) =>
    apiClient.post(`/episodes/${episodeId}/storyboard/confirm`, data) as unknown as Promise<ApiResponse<void>>,
};
