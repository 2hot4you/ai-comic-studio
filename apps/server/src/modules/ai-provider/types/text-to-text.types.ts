export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface TextToTextParams {
  messages: ChatMessage[];
  temperature?: number;
  maxTokens?: number;
  topP?: number;
  stop?: string[];
}

export interface TextToTextChunk {
  delta: string;
  finishReason?: 'stop' | 'length' | 'content_filter' | null;
}

export interface TextToTextResult {
  content: string;
  finishReason: 'stop' | 'length' | 'content_filter';
  usage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
}
