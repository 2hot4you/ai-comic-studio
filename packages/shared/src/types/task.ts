// ─── Task Types ─────────────────────────────────────

export type TaskType =
  | 'storyboard_gen'
  | 'character_image'
  | 'scene_image'
  | 'prop_image'
  | 'video_gen'
  | 'voiceover_gen'
  | 'composition'
  | 'style_reverse';

export type TaskStatus = 'queued' | 'running' | 'completed' | 'failed' | 'cancelled';

export interface Task {
  id: string;
  type: TaskType;
  status: TaskStatus;
  priority: number;
  progress: number;
  projectId: string | null;
  episodeId: string | null;
  targetId: string | null;
  targetType: string | null;
  inputParams: Record<string, unknown>;
  outputResult: Record<string, unknown> | null;
  errorMessage: string | null;
  aiModelId: string | null;
  createdBy: string;
  startedAt: string | null;
  completedAt: string | null;
  createdAt: string;
  updatedAt: string;
}
