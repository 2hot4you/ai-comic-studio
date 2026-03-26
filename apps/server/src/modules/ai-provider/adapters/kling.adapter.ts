import { Injectable, Logger } from '@nestjs/common';
import { createHmac } from 'crypto';
import { AiAdapter } from '../decorators/ai-adapter.decorator';
import { AiCapability } from '../types/ai-capability.enum';
import { IAiAdapter, AdapterConfig } from '../interfaces/base-adapter.interface';
import { ITextToImageAdapter } from '../interfaces/text-to-image-adapter.interface';
import { IImageToVideoAdapter } from '../interfaces/image-to-video-adapter.interface';
import { TextToImageParams, TextToImageResult } from '../types/text-to-image.types';
import { ImageToVideoParams, ImageToVideoResult } from '../types/image-to-video.types';
import { PollResult } from '../types/poll-result.types';
import { AiProviderError } from '../errors/ai-provider.error';

@AiAdapter({
  provider: 'kling',
  capabilities: [AiCapability.TEXT_TO_IMAGE, AiCapability.IMAGE_TO_VIDEO],
})
@Injectable()
export class KlingAdapter
  implements IAiAdapter, ITextToImageAdapter, IImageToVideoAdapter
{
  readonly providerKey = 'kling';
  private readonly logger = new Logger(KlingAdapter.name);

  async healthCheck(config: AdapterConfig) {
    const start = Date.now();
    try {
      const token = this.generateJwtToken(config);
      const res = await fetch(`${config.endpoint}/v1/images/generations`, {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(10_000),
      });
      // Kling 返回 405 或 200 均表示认证通过
      return { ok: res.status < 500, latencyMs: Date.now() - start };
    } catch (e) {
      this.logger.warn(`Kling health check failed: ${e}`);
      return { ok: false, latencyMs: Date.now() - start, error: String(e) };
    }
  }

  // ==================== 文生图 (Seedream) ====================

  async generateImage(
    params: TextToImageParams,
    config: AdapterConfig,
  ): Promise<TextToImageResult> {
    const token = this.generateJwtToken(config);
    const imageModel = config.defaultParams?.imageModel ?? 'kling-v2';

    const body: Record<string, any> = {
      model: imageModel,
      prompt: params.prompt,
      n: params.count ?? 1,
      ...(params.negativePrompt && { negative_prompt: params.negativePrompt }),
      ...(params.width && params.height && {
        image_size: `${params.width}x${params.height}`,
      }),
      ...(params.seed !== undefined && { seed: params.seed }),
      ...params.extra,
    };

    const response = await fetch(`${config.endpoint}/v1/images/generations`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'kling');
    }

    const result = (await response.json()) as Record<string, any>;
    const data = result.data;

    // Kling 是异步 API，返回 task_id
    if (data?.task_id) {
      return {
        images: [],
        externalTaskId: data.task_id,
      };
    }

    // 万一直接返回了图片（未来版本可能支持）
    const images = (data?.images ?? []).map((img: any) => ({
      url: img.url,
      seed: img.seed,
    }));

    return { images };
  }

  async pollImageTask(
    externalTaskId: string,
    config: AdapterConfig,
  ): Promise<PollResult> {
    const token = this.generateJwtToken(config);

    const response = await fetch(
      `${config.endpoint}/v1/images/generations/${externalTaskId}`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15_000),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'kling');
    }

    const result = (await response.json()) as Record<string, any>;
    const data = result.data;
    const status = this.mapKlingStatus(data?.task_status);

    if (status === 'completed' && data?.task_result?.images?.length) {
      return {
        status: 'completed',
        progress: 100,
        result: {
          images: data.task_result.images.map((img: any) => ({
            url: img.url,
            seed: img.seed,
          })),
        },
      };
    }

    if (status === 'failed') {
      return {
        status: 'failed',
        error: data?.task_status_msg ?? 'Image generation failed',
      };
    }

    return {
      status,
      progress: data?.task_progress ?? undefined,
    };
  }

  // ==================== 图生视频 (Seedance) ====================

  async generateVideo(
    params: ImageToVideoParams,
    config: AdapterConfig,
  ): Promise<ImageToVideoResult> {
    const token = this.generateJwtToken(config);
    const videoModel = config.defaultParams?.videoModel ?? 'kling-v1-6';

    const body: Record<string, any> = {
      model: videoModel,
      image: params.imageUrl,
      ...(params.prompt && { prompt: params.prompt }),
      ...(params.duration && { duration: String(params.duration) }),
      ...(params.aspectRatio && { aspect_ratio: params.aspectRatio }),
      ...params.extra,
    };

    const response = await fetch(`${config.endpoint}/v1/videos/image2video`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(30_000),
    });

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'kling');
    }

    const result = (await response.json()) as Record<string, any>;
    const data = result.data;

    return {
      externalTaskId: data?.task_id,
    };
  }

  async pollVideoTask(
    externalTaskId: string,
    config: AdapterConfig,
  ): Promise<PollResult> {
    const token = this.generateJwtToken(config);

    const response = await fetch(
      `${config.endpoint}/v1/videos/image2video/${externalTaskId}`,
      {
        method: 'GET',
        headers: { Authorization: `Bearer ${token}` },
        signal: AbortSignal.timeout(15_000),
      },
    );

    if (!response.ok) {
      const errorBody = await response.text().catch(() => '');
      throw AiProviderError.fromHttpStatus(response.status, errorBody, 'kling');
    }

    const result = (await response.json()) as Record<string, any>;
    const data = result.data;
    const status = this.mapKlingStatus(data?.task_status);

    if (status === 'completed' && data?.task_result?.videos?.length) {
      return {
        status: 'completed',
        progress: 100,
        result: {
          videoUrl: data.task_result.videos[0].url,
        },
      };
    }

    if (status === 'failed') {
      return {
        status: 'failed',
        error: data?.task_status_msg ?? 'Video generation failed',
      };
    }

    return {
      status,
      progress: data?.task_progress ?? undefined,
    };
  }

  // ==================== JWT Token ====================

  /**
   * 生成 Kling API JWT Token
   * Kling 使用 Access Key（作为 iss）+ Secret Key（作为签名密钥）
   * 配置方式：apiKey 字段存 accessKey，defaultParams.secretKey 存 secretKey
   */
  private generateJwtToken(config: AdapterConfig): string {
    const accessKey = config.apiKey;
    const secretKey = config.defaultParams?.secretKey ?? '';

    const header = { alg: 'HS256', typ: 'JWT' };
    const now = Math.floor(Date.now() / 1000);
    const payload = {
      iss: accessKey,
      exp: now + 1800, // 30 分钟
      nbf: now - 5,
      iat: now,
    };

    const encodedHeader = this.base64UrlEncode(JSON.stringify(header));
    const encodedPayload = this.base64UrlEncode(JSON.stringify(payload));
    const signingInput = `${encodedHeader}.${encodedPayload}`;

    const signature = createHmac('sha256', secretKey)
      .update(signingInput)
      .digest();
    const encodedSignature = this.base64UrlEncodeBuffer(signature);

    return `${signingInput}.${encodedSignature}`;
  }

  private base64UrlEncode(str: string): string {
    return Buffer.from(str)
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  private base64UrlEncodeBuffer(buf: Buffer): string {
    return buf
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }

  // ==================== 状态映射 ====================

  private mapKlingStatus(
    klingStatus?: string,
  ): 'pending' | 'processing' | 'completed' | 'failed' {
    switch (klingStatus) {
      case 'submitted':
      case 'queued':
        return 'pending';
      case 'processing':
        return 'processing';
      case 'succeed':
        return 'completed';
      case 'failed':
      default:
        return 'failed';
    }
  }
}
