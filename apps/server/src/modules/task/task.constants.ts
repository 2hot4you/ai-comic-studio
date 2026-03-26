export const AI_GENERATION_QUEUE = 'ai-generation';

export enum TaskType {
  TEXT_GENERATION = 'text_generation',
  IMAGE_GENERATION = 'image_generation',
  VIDEO_GENERATION = 'video_generation',
  TTS_GENERATION = 'tts_generation',
  IMAGE_UNDERSTANDING = 'image_understanding',
  SCRIPT_GENERATION = 'script_generation',
  STORYBOARD_GENERATION = 'storyboard_generation',
}

export enum TaskStatus {
  QUEUED = 'queued',
  RUNNING = 'running',
  COMPLETED = 'completed',
  FAILED = 'failed',
  CANCELLED = 'cancelled',
}
