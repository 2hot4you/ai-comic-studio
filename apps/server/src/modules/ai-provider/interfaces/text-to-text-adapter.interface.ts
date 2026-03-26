import { AdapterConfig } from './base-adapter.interface';
import { TextToTextParams, TextToTextChunk, TextToTextResult } from '../types';

export interface ITextToTextAdapter {
  streamText(
    params: TextToTextParams,
    config: AdapterConfig,
  ): AsyncGenerator<TextToTextChunk, void, unknown>;

  generateText?(
    params: TextToTextParams,
    config: AdapterConfig,
  ): Promise<TextToTextResult>;
}
