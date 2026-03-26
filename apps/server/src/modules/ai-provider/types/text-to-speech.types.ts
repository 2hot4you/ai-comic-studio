export interface TextToSpeechParams {
  text: string;
  voice: string;
  speed?: number;
  responseFormat?: 'mp3' | 'opus' | 'aac' | 'flac' | 'wav';
  extra?: Record<string, any>;
}

export interface TextToSpeechResult {
  audioUrl?: string;
  audioBuffer?: Buffer;
  durationMs?: number;
}
