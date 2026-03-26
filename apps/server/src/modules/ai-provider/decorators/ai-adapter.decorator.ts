import { SetMetadata } from '@nestjs/common';
import { AiCapability } from '../types/ai-capability.enum';

export const AI_ADAPTER_METADATA = 'AI_ADAPTER_METADATA';

export interface AiAdapterMetadata {
  provider: string;
  capabilities: AiCapability[];
}

/**
 * 标记一个类为 AI Adapter，自动注册到 AdapterRegistry。
 *
 * @example
 * @AiAdapter({ provider: 'openai', capabilities: [AiCapability.TEXT_TO_TEXT, AiCapability.TEXT_TO_SPEECH] })
 * @Injectable()
 * export class OpenAiAdapter implements ITextToTextAdapter, ITextToSpeechAdapter { ... }
 */
export function AiAdapter(metadata: AiAdapterMetadata): ClassDecorator {
  return SetMetadata(AI_ADAPTER_METADATA, metadata);
}
