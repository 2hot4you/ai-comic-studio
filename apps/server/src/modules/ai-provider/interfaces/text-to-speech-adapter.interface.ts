import { AdapterConfig } from './base-adapter.interface';
import { TextToSpeechParams, TextToSpeechResult } from '../types';

export interface ITextToSpeechAdapter {
  synthesize(
    params: TextToSpeechParams,
    config: AdapterConfig,
  ): Promise<TextToSpeechResult>;
}
