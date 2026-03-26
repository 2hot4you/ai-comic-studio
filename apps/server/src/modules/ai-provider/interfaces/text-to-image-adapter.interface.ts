import { AdapterConfig } from './base-adapter.interface';
import { TextToImageParams, TextToImageResult, PollResult } from '../types';

export interface ITextToImageAdapter {
  generateImage(
    params: TextToImageParams,
    config: AdapterConfig,
  ): Promise<TextToImageResult>;

  pollImageTask?(
    externalTaskId: string,
    config: AdapterConfig,
  ): Promise<PollResult>;
}
