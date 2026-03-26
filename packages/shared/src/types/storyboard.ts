// ─── Storyboard Types ───────────────────────────────

export type StoryboardStatus = 'draft' | 'pending' | 'generating' | 'generated' | 'composed';

export interface DialogueLine {
  speaker: string;
  text: string;
}

export interface Storyboard {
  id: string;
  episodeId: string;
  sortOrder: number;
  sceneDescription: string | null;
  cameraMovement: string | null;
  dialogue: DialogueLine[] | null;
  actionDescription: string | null;
  duration: number;
  status: StoryboardStatus;
  videoModelId: string | null;
  videoConfig: Record<string, unknown> | null;
  videoUrl: string | null;
  videoThumbnailUrl: string | null;
  voiceoverUrl: string | null;
  voiceoverConfig: Record<string, unknown> | null;
  createdAt: string;
  updatedAt: string;
}
