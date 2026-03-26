import { apiClient } from './api-client';
import type { ApiResponse } from '@ai-comic/shared';

export interface Composition {
  id: string;
  episodeId: string;
  status: 'draft' | 'composing' | 'completed' | 'failed';
  config: CompositionConfig;
  outputUrl: string | null;
  outputFormat: string | null;
  duration: number | null;
  progress: number;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface CompositionConfig {
  transition: TransitionConfig;
  bgm: BgmConfig;
  subtitle: SubtitleConfig;
  export: ExportConfig;
  intro?: string | null;
  outro?: string | null;
}

export interface TransitionConfig {
  type: 'fade' | 'cut' | 'dissolve' | 'slide' | 'flash';
  duration: number; // ms
  applyToAll: boolean;
}

export interface BgmConfig {
  url: string | null;
  name: string | null;
  volume: number; // 0-100
  fadeIn: boolean;
  fadeOut: boolean;
  loop: boolean;
}

export interface SubtitleConfig {
  enabled: boolean;
  fontFamily: string;
  fontSize: number;
  color: string;
  bgColor: string;
  bgOpacity: number;
  position: 'top' | 'center' | 'bottom';
  animation: 'none' | 'fade' | 'typewriter';
}

export interface ExportConfig {
  format: 'mp4' | 'webm';
  resolution: '720p' | '1080p' | '2k' | '4k';
  fps: 24 | 30 | 60;
  codec: 'h264' | 'h265';
  watermark: WatermarkConfig | null;
}

export interface WatermarkConfig {
  type: 'text' | 'image';
  content: string;
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  opacity: number;
}

export interface TimelineTrack {
  id: string;
  compositionId: string;
  type: 'video' | 'audio' | 'bgm' | 'subtitle';
  clips: TimelineClip[];
}

export interface TimelineClip {
  id: string;
  trackId: string;
  storyboardId?: string;
  startTime: number; // ms
  endTime: number; // ms
  duration: number; // ms
  content: string | null; // subtitle text or audio url
  order: number;
  transition?: TransitionConfig;
}

export interface UpdateTimelineDto {
  clips: {
    id?: string;
    storyboardId?: string;
    startTime: number;
    endTime: number;
    content?: string | null;
    order: number;
    transition?: TransitionConfig;
  }[];
}

export const composeApi = {
  getComposition: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/composition`) as unknown as Promise<ApiResponse<Composition>>,

  updateConfig: (episodeId: string, config: Partial<CompositionConfig>) =>
    apiClient.put(`/episodes/${episodeId}/composition/config`, config) as unknown as Promise<ApiResponse<Composition>>,

  getTimeline: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/composition/timeline`) as unknown as Promise<ApiResponse<TimelineTrack[]>>,

  updateTimeline: (episodeId: string, trackType: string, dto: UpdateTimelineDto) =>
    apiClient.put(`/episodes/${episodeId}/composition/timeline/${trackType}`, dto) as unknown as Promise<ApiResponse<TimelineTrack>>,

  preview: (episodeId: string) =>
    apiClient.post(`/episodes/${episodeId}/composition/preview`) as unknown as Promise<ApiResponse<{ taskId: string; previewUrl?: string }>>,

  exportComposition: (episodeId: string, config: ExportConfig) =>
    apiClient.post(`/episodes/${episodeId}/composition/export`, config) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  exportSequence: (episodeId: string) =>
    apiClient.post(`/episodes/${episodeId}/composition/export-sequence`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  exportSubtitles: (episodeId: string, format: 'srt' | 'ass') =>
    apiClient.post(`/episodes/${episodeId}/composition/export-subtitles`, { format }) as unknown as Promise<ApiResponse<{ url: string }>>,

  uploadBgm: (episodeId: string, formData: FormData) =>
    apiClient.post(`/episodes/${episodeId}/composition/bgm`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }) as unknown as Promise<ApiResponse<{ url: string; name: string }>>,

  getExportHistory: (episodeId: string) =>
    apiClient.get(`/episodes/${episodeId}/composition/exports`) as unknown as Promise<ApiResponse<ExportRecord[]>>,
};

export interface ExportRecord {
  id: string;
  episodeId: string;
  format: string;
  resolution: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  outputUrl: string | null;
  fileSize: number | null;
  createdAt: string;
}
