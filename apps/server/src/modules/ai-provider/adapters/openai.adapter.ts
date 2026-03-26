import { Injectable, Logger } from '@nestjs/common';
import { AiAdapter } from '../decorators/ai-adapter.decorator';
import { AiCapability } from '../types/ai-capability.enum';
import { IAiAdapter, AdapterConfig } from '../interfaces/base-adapter.interface';
import { ITextToTextAdapter } from '../interfaces/text-to-text-adapter.interface';
import { ITextToSpeechAdapter } from '../interfaces/text-to-speech-adapter.interface';
import { TextToTextParams, TextToTextChunk } from '../types/text-to-text.types';
import { TextToSpeechParams, TextToSpeechResult } from '../types/text-to-speech.types';
import { AiProviderError } from '../errors/ai-provider.error';

@AiAdapter({
  provider: 'openai',
  capabilities: [AiCapability.TEXT_TO_TEXT, AiCapability.TEXT_TO_SPEECH],
})
@Injectable()
export class OpenAiAdapter implements IAiAdapter, ITextToTextAdapter, ITextToSpeechAdapter {
  readonly providerKey = 'openai';
  private readonly logger = new Logger(OpenAiAdapter.name);

  async healthCheck(config: AdapterConfig) {
    const start = Date.now();
    try {
      const res = await fetch(`${config.endpoint}/models`, {
        headers: { Authorization: `Bearer ${config.apiKey}` },
        signal: AbortSignal.timeout(10_000),
      });
      return { ok: res.ok, latencyMs: Date.now() - start };
    } catch (e) {
      this.logger.warn(`OpenAI health check failed: ${e}`);
      return { ok: false, latencyMs: Date.now() - start, error: String(e) };
    }
  }

  async *streamText(
    params: TextToTextParams,
    config: AdapterConfig,
  ): AsyncGenerator<TextToTextChunk, void, unknown> {
    const body = {
      model: config.modelId,
      messages: params.messages,
      temperature: params.temperature ?? config.defaultParams?.temperature,
      max_tokens: params.maxTokens ?? config.defaultParams?.max_tokens,
      top_p: params.topP,
      stop: params.stop,
      stream: true,
    };

    const response = await fetch(`${config.endpoint}/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'openai');
    }

    const reader = response.body!.getReader();
    const decoder = new TextDecoder();
    let buffer = '';

    try {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split('\n');
        buffer = lines.pop()!;

        for (const line of lines) {
          const trimmed = line.trim();
          if (!trimmed.startsWith('data: ')) continue;
          const data = trimmed.slice(6).trim();
          if (data === '[DONE]') return;

          try {
            const parsed = JSON.parse(data);
            const delta = parsed.choices?.[0]?.delta?.content ?? '';
            const finishReason = parsed.choices?.[0]?.finish_reason ?? null;

            if (delta || finishReason) {
              yield { delta, finishReason };
            }
          } catch {
            // 忽略非 JSON 行
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  async synthesize(
    params: TextToSpeechParams,
    config: AdapterConfig,
  ): Promise<TextToSpeechResult> {
    const body = {
      model: config.defaultParams?.ttsModel ?? 'tts-1',
      input: params.text,
      voice: params.voice,
      speed: params.speed ?? 1.0,
      response_format: params.responseFormat ?? 'mp3',
    };

    const response = await fetch(`${config.endpoint}/audio/speech`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${config.apiKey}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(60_000),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'openai');
    }

    const audioBuffer = Buffer.from(await response.arrayBuffer());
    return { audioBuffer };
  }
}
