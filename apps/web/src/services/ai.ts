import { apiClient } from './api-client';
import type { ApiResponse } from '@ai-comic/shared';

// SSE streaming for script AI operations
export interface AiRewriteParams {
  episodeId: string;
  action: 'rewrite' | 'continue' | 'rewrite-selection';
  text: string;
  selection?: string;
}

export interface AiStreamEvent {
  type: 'chunk' | 'done' | 'error';
  data: string;
}

export interface StoryboardStreamEvent {
  type: 'progress' | 'storyboard' | 'done' | 'error';
  data: any;
  progress?: number;
  message?: string;
}

// SSE helper: returns an async generator
export async function* streamAiRewrite(params: AiRewriteParams): AsyncGenerator<AiStreamEvent> {
  const token = typeof window !== 'undefined' 
    ? (() => { try { return JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.token; } catch { return null; } })()
    : null;
  
  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || '/api/v1'}/episodes/${params.episodeId}/script/ai-rewrite`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: JSON.stringify({ action: params.action, text: params.text, selection: params.selection }),
    },
  );

  if (!response.ok) {
    yield { type: 'error', data: `HTTP ${response.status}` };
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) { yield { type: 'error', data: 'No reader' }; return; }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          const parsed = JSON.parse(line.slice(6));
          yield parsed as AiStreamEvent;
        } catch {
          yield { type: 'chunk', data: line.slice(6) };
        }
      }
    }
  }
}

// SSE helper for storyboard generation  
export async function* streamStoryboardGeneration(episodeId: string): AsyncGenerator<StoryboardStreamEvent> {
  const token = typeof window !== 'undefined' 
    ? (() => { try { return JSON.parse(localStorage.getItem('auth-storage') || '{}')?.state?.token; } catch { return null; } })()
    : null;

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL || '/api/v1'}/episodes/${episodeId}/script/generate-storyboard`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    },
  );

  if (!response.ok) {
    yield { type: 'error', data: `HTTP ${response.status}`, progress: 0 };
    return;
  }

  const reader = response.body?.getReader();
  if (!reader) { yield { type: 'error', data: 'No reader', progress: 0 }; return; }

  const decoder = new TextDecoder();
  let buffer = '';

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;

    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split('\n');
    buffer = lines.pop() || '';

    for (const line of lines) {
      if (line.startsWith('data: ')) {
        try {
          yield JSON.parse(line.slice(6)) as StoryboardStreamEvent;
        } catch {
          // skip malformed
        }
      }
    }
  }
}

// Task submission APIs
export const aiApi = {
  submitAssetGeneration: (assetId: string) =>
    apiClient.post(`/assets/${assetId}/generate-image`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  submitVideoGeneration: (storyboardId: string) =>
    apiClient.post(`/storyboards/${storyboardId}/generate-video`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  submitVoiceoverGeneration: (storyboardId: string) =>
    apiClient.post(`/storyboards/${storyboardId}/generate-voiceover`) as unknown as Promise<ApiResponse<{ taskId: string }>>,

  submitBatchVideoGeneration: (episodeId: string, options?: { videoModelId?: string; defaultPrompt?: string }) =>
    apiClient.post(`/episodes/${episodeId}/batch-generate-videos`, options ?? {}) as unknown as Promise<ApiResponse<{ taskIds: string[] }>>,

  submitBatchVoiceoverGeneration: (storyboardIds: string[]) =>
    apiClient.post('/storyboards/batch-generate-voiceover', { storyboardIds }) as unknown as Promise<ApiResponse<{ taskIds: string[] }>>,
};
