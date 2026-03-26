export interface TextToImageParams {
  prompt: string;
  negativePrompt?: string;
  width?: number;
  height?: number;
  count?: number;
  seed?: number;
  extra?: Record<string, any>;
}

export interface GeneratedImage {
  url?: string;
  base64?: string;
  seed?: number;
  revisedPrompt?: string;
}

export interface TextToImageResult {
  images: GeneratedImage[];
  externalTaskId?: string;
}
