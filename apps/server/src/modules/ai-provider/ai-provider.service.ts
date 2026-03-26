import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { AiModelService } from '../ai-model/ai-model.service';
import { AdapterRegistry } from './adapter-registry';
import { AdapterConfig } from './interfaces/base-adapter.interface';
import { AiCapability } from './types/ai-capability.enum';
import {
  TextToTextParams,
  TextToTextChunk,
  TextToTextResult,
  TextToImageParams,
  TextToImageResult,
  ImageToVideoParams,
  ImageToVideoResult,
  TextToSpeechParams,
  TextToSpeechResult,
  PollResult,
} from './types';
import { AiProviderError } from './errors/ai-provider.error';

@Injectable()
export class AiProviderService {
  private readonly logger = new Logger(AiProviderService.name);

  constructor(
    private readonly registry: AdapterRegistry,
    private readonly aiModelService: AiModelService,
    private readonly prisma: PrismaService,
  ) {}

  // ==================== 配置解析 ====================

  private async resolveConfig(
    modelId: string,
  ): Promise<{ provider: string; config: AdapterConfig }> {
    const model = await this.prisma.aiModel.findUnique({ where: { id: modelId } });
    if (!model) {
      throw new AiProviderError('Model not found', 'MODEL_NOT_FOUND');
    }
    if (!model.isEnabled) {
      throw new AiProviderError('Model is disabled', 'MODEL_DISABLED');
    }

    const apiKey = await this.aiModelService.getDecryptedApiKey(modelId);

    return {
      provider: model.provider,
      config: {
        endpoint: model.endpoint,
        apiKey,
        modelId: model.modelId ?? '',
        defaultParams: (model.defaultParams as Record<string, any>) ?? {},
      },
    };
  }

  async getDefaultModelId(capability: AiCapability): Promise<string> {
    const model = await this.prisma.aiModel.findFirst({
      where: { type: capability, isDefault: true, isEnabled: true },
    });
    if (!model) {
      throw new AiProviderError(
        `No default model configured for capability: ${capability}`,
        'NO_DEFAULT_MODEL',
      );
    }
    return model.id;
  }

  // ==================== 文生文（流式） ====================

  async *streamText(
    modelId: string,
    params: TextToTextParams,
  ): AsyncGenerator<TextToTextChunk, void, unknown> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getTextToTextAdapter(provider);

    try {
      yield* adapter.streamText(params, config);
    } catch (error) {
      throw this.wrapError(error, provider, 'streamText');
    }
  }

  async generateText(
    modelId: string,
    params: TextToTextParams,
  ): Promise<TextToTextResult> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getTextToTextAdapter(provider);

    if (adapter.generateText) {
      try {
        return await adapter.generateText(params, config);
      } catch (error) {
        throw this.wrapError(error, provider, 'generateText');
      }
    }

    // 消费流式接口拼接完整响应
    let content = '';
    let finishReason: string = 'stop';
    try {
      for await (const chunk of adapter.streamText(params, config)) {
        content += chunk.delta;
        if (chunk.finishReason) finishReason = chunk.finishReason;
      }
    } catch (error) {
      throw this.wrapError(error, provider, 'generateText(stream)');
    }

    return {
      content,
      finishReason: finishReason as TextToTextResult['finishReason'],
      usage: { promptTokens: 0, completionTokens: 0, totalTokens: 0 },
    };
  }

  // ==================== 文生图 ====================

  async generateImage(
    modelId: string,
    params: TextToImageParams,
  ): Promise<TextToImageResult> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getTextToImageAdapter(provider);

    try {
      return await adapter.generateImage(params, config);
    } catch (error) {
      throw this.wrapError(error, provider, 'generateImage');
    }
  }

  async pollImageTask(modelId: string, externalTaskId: string): Promise<PollResult> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getTextToImageAdapter(provider);

    if (!adapter.pollImageTask) {
      throw new AiProviderError(
        'This provider does not support async polling',
        'POLL_NOT_SUPPORTED',
        provider,
      );
    }

    try {
      return await adapter.pollImageTask(externalTaskId, config);
    } catch (error) {
      throw this.wrapError(error, provider, 'pollImageTask');
    }
  }

  // ==================== 图生视频 ====================

  async generateVideo(
    modelId: string,
    params: ImageToVideoParams,
  ): Promise<ImageToVideoResult> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getImageToVideoAdapter(provider);

    try {
      return await adapter.generateVideo(params, config);
    } catch (error) {
      throw this.wrapError(error, provider, 'generateVideo');
    }
  }

  async pollVideoTask(modelId: string, externalTaskId: string): Promise<PollResult> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getImageToVideoAdapter(provider);

    try {
      return await adapter.pollVideoTask(externalTaskId, config);
    } catch (error) {
      throw this.wrapError(error, provider, 'pollVideoTask');
    }
  }

  // ==================== TTS 配音 ====================

  async synthesizeSpeech(
    modelId: string,
    params: TextToSpeechParams,
  ): Promise<TextToSpeechResult> {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getTextToSpeechAdapter(provider);

    try {
      return await adapter.synthesize(params, config);
    } catch (error) {
      throw this.wrapError(error, provider, 'synthesize');
    }
  }

  // ==================== 健康检查 ====================

  async testConnection(modelId: string) {
    const { provider, config } = await this.resolveConfig(modelId);
    const adapter = this.registry.getAdapter(provider);
    return adapter.healthCheck(config);
  }

  // ==================== 辅助 ====================

  listRegisteredProviders() {
    return this.registry.listAdapters();
  }

  private wrapError(
    error: unknown,
    provider: string,
    method: string,
  ): AiProviderError {
    if (error instanceof AiProviderError) return error;
    const msg = error instanceof Error ? error.message : String(error);
    this.logger.error(`[${provider}] ${method} failed: ${msg}`);
    return new AiProviderError(msg, 'PROVIDER_ERROR', provider);
  }
}
