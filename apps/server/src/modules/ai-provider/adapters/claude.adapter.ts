import { Injectable, Logger } from '@nestjs/common';
import { AiAdapter } from '../decorators/ai-adapter.decorator';
import { AiCapability } from '../types/ai-capability.enum';
import { IAiAdapter, AdapterConfig } from '../interfaces/base-adapter.interface';
import { ITextToTextAdapter } from '../interfaces/text-to-text-adapter.interface';
import { TextToTextParams, TextToTextChunk } from '../types/text-to-text.types';
import { AiProviderError } from '../errors/ai-provider.error';

@AiAdapter({
  provider: 'claude',
  capabilities: [AiCapability.TEXT_TO_TEXT],
})
@Injectable()
export class ClaudeAdapter implements IAiAdapter, ITextToTextAdapter {
  readonly providerKey = 'claude';
  private readonly logger = new Logger(ClaudeAdapter.name);

  async healthCheck(config: AdapterConfig) {
    const start = Date.now();
    try {
      // Anthropic 没有 /models 端点，用 messages 带空请求测试认证
      const res = await fetch(`${config.endpoint}/messages`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': config.apiKey,
          'anthropic-version': config.defaultParams?.anthropic_version ?? '2023-06-01',
        },
        body: JSON.stringify({
          model: config.modelId,
          max_tokens: 1,
          messages: [{ role: 'user', content: 'hi' }],
        }),
        signal: AbortSignal.timeout(10_000),
      });
      return { ok: res.ok, latencyMs: Date.now() - start };
    } catch (e) {
      this.logger.warn(`Claude health check failed: ${e}`);
      return { ok: false, latencyMs: Date.now() - start, error: String(e) };
    }
  }

  async *streamText(
    params: TextToTextParams,
    config: AdapterConfig,
  ): AsyncGenerator<TextToTextChunk, void, unknown> {
    // Anthropic: system 消息不在 messages 数组里，要提到顶层
    const systemMessage = params.messages.find((m) => m.role === 'system');
    const chatMessages = params.messages
      .filter((m) => m.role !== 'system')
      .map((m) => ({ role: m.role, content: m.content }));

    const body: Record<string, any> = {
      model: config.modelId,
      max_tokens: params.maxTokens ?? config.defaultParams?.max_tokens ?? 4096,
      messages: chatMessages,
      stream: true,
    };

    if (systemMessage) {
      body.system = systemMessage.content;
    }

    if (params.temperature !== undefined) {
      body.temperature = params.temperature;
    } else if (config.defaultParams?.temperature !== undefined) {
      body.temperature = config.defaultParams.temperature;
    }

    if (params.topP !== undefined) {
      body.top_p = params.topP;
    }

    if (params.stop?.length) {
      body.stop_sequences = params.stop;
    }

    const response = await fetch(`${config.endpoint}/messages`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': config.apiKey,
        'anthropic-version': config.defaultParams?.anthropic_version ?? '2023-06-01',
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(120_000),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'claude');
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

          try {
            const parsed = JSON.parse(data);

            // Anthropic SSE 事件类型：
            // content_block_delta → 包含增量文本
            // message_delta → 包含 stop_reason
            // message_stop → 流结束

            if (parsed.type === 'content_block_delta') {
              const delta = parsed.delta?.text ?? '';
              if (delta) {
                yield { delta, finishReason: null };
              }
            } else if (parsed.type === 'message_delta') {
              const stopReason = parsed.delta?.stop_reason;
              const mapped = this.mapStopReason(stopReason);
              yield { delta: '', finishReason: mapped };
            } else if (parsed.type === 'message_stop') {
              return;
            }
          } catch {
            // 忽略非 JSON 行（如 event: 行）
          }
        }
      }
    } finally {
      reader.releaseLock();
    }
  }

  private mapStopReason(
    reason?: string,
  ): 'stop' | 'length' | 'content_filter' | null {
    switch (reason) {
      case 'end_turn':
      case 'stop_sequence':
        return 'stop';
      case 'max_tokens':
        return 'length';
      default:
        return null;
    }
  }
}
