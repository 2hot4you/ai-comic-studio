import { AdapterConfig } from './base-adapter.interface';
import { ImageToVideoParams, ImageToVideoResult, PollResult } from '../types';

export interface IImageToVideoAdapter {
  generateVideo(
    params: ImageToVideoParams,
    config: AdapterConfig,
  ): Promise<ImageToVideoResult>;

  pollVideoTask(
    externalTaskId: string,
    config: AdapterConfig,
  ): Promise<PollResult>;
}
