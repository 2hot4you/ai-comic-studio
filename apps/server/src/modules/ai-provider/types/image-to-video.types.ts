export interface ImageToVideoParams {
  imageUrl: string;
  prompt?: string;
  duration?: number;
  aspectRatio?: string;
  extra?: Record<string, any>;
}

export interface ImageToVideoResult {
  videoUrl?: string;
  externalTaskId?: string;
}
