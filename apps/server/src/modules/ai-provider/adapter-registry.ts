import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { DiscoveryService } from '@nestjs/core';
import { AI_ADAPTER_METADATA, AiAdapterMetadata } from './decorators/ai-adapter.decorator';
import { IAiAdapter } from './interfaces/base-adapter.interface';
import { ITextToTextAdapter } from './interfaces/text-to-text-adapter.interface';
import { ITextToImageAdapter } from './interfaces/text-to-image-adapter.interface';
import { IImageToVideoAdapter } from './interfaces/image-to-video-adapter.interface';
import { ITextToSpeechAdapter } from './interfaces/text-to-speech-adapter.interface';
import { AiCapability } from './types/ai-capability.enum';
import { AiProviderError } from './errors/ai-provider.error';

@Injectable()
export class AdapterRegistry implements OnModuleInit {
  private readonly logger = new Logger(AdapterRegistry.name);

  private readonly adapterMap = new Map<string, IAiAdapter>();
  private readonly capabilityMap = new Map<string, AiCapability[]>();

  constructor(private readonly discovery: DiscoveryService) {}

  onModuleInit() {
    const wrappers = this.discovery.getProviders();

    for (const wrapper of wrappers) {
      const instance = wrapper.instance;
      if (!instance || !instance.constructor) continue;

      const metadata: AiAdapterMetadata | undefined = Reflect.getMetadata(
        AI_ADAPTER_METADATA,
        instance.constructor,
      );

      if (metadata) {
        this.adapterMap.set(metadata.provider, instance as IAiAdapter);
        this.capabilityMap.set(metadata.provider, metadata.capabilities);
        this.logger.log(
          `Registered adapter: ${metadata.provider} → [${metadata.capabilities.join(', ')}]`,
        );
      }
    }

    this.logger.log(`Total adapters registered: ${this.adapterMap.size}`);
  }

  getAdapter(provider: string): IAiAdapter {
    const adapter = this.adapterMap.get(provider);
    if (!adapter) {
      throw new AiProviderError(
        `No adapter registered for provider: ${provider}`,
        'ADAPTER_NOT_FOUND',
        provider,
      );
    }
    return adapter;
  }

  getTextToTextAdapter(provider: string): ITextToTextAdapter {
    const adapter = this.getAdapter(provider);
    if (!this.capabilityMap.get(provider)?.includes(AiCapability.TEXT_TO_TEXT)) {
      throw new AiProviderError(
        `Provider "${provider}" does not support text-to-text`,
        'CAPABILITY_NOT_SUPPORTED',
        provider,
      );
    }
    return adapter as unknown as ITextToTextAdapter;
  }

  getTextToImageAdapter(provider: string): ITextToImageAdapter {
    const adapter = this.getAdapter(provider);
    if (!this.capabilityMap.get(provider)?.includes(AiCapability.TEXT_TO_IMAGE)) {
      throw new AiProviderError(
        `Provider "${provider}" does not support text-to-image`,
        'CAPABILITY_NOT_SUPPORTED',
        provider,
      );
    }
    return adapter as unknown as ITextToImageAdapter;
  }

  getImageToVideoAdapter(provider: string): IImageToVideoAdapter {
    const adapter = this.getAdapter(provider);
    if (!this.capabilityMap.get(provider)?.includes(AiCapability.IMAGE_TO_VIDEO)) {
      throw new AiProviderError(
        `Provider "${provider}" does not support image-to-video`,
        'CAPABILITY_NOT_SUPPORTED',
        provider,
      );
    }
    return adapter as unknown as IImageToVideoAdapter;
  }

  getTextToSpeechAdapter(provider: string): ITextToSpeechAdapter {
    const adapter = this.getAdapter(provider);
    if (!this.capabilityMap.get(provider)?.includes(AiCapability.TEXT_TO_SPEECH)) {
      throw new AiProviderError(
        `Provider "${provider}" does not support text-to-speech`,
        'CAPABILITY_NOT_SUPPORTED',
        provider,
      );
    }
    return adapter as unknown as ITextToSpeechAdapter;
  }

  listAdapters(): Array<{ provider: string; capabilities: AiCapability[] }> {
    return Array.from(this.capabilityMap.entries()).map(([provider, capabilities]) => ({
      provider,
      capabilities,
    }));
  }
}
