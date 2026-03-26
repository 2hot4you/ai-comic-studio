import { Module } from '@nestjs/common';
import { DiscoveryModule } from '@nestjs/core';
import { AiModelModule } from '../ai-model/ai-model.module';
import { AiProviderService } from './ai-provider.service';
import { AdapterRegistry } from './adapter-registry';

// Adapters
import { OpenAiAdapter } from './adapters/openai.adapter';
import { ClaudeAdapter } from './adapters/claude.adapter';
import { KlingAdapter } from './adapters/kling.adapter';

@Module({
  imports: [
    DiscoveryModule,
    AiModelModule,
  ],
  providers: [
    AdapterRegistry,
    AiProviderService,
    // ── Adapters ──
    OpenAiAdapter,
    ClaudeAdapter,
    KlingAdapter,
  ],
  exports: [AiProviderService],
})
export class AiProviderModule {}
