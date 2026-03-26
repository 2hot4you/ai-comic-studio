import {
  Injectable,
  Logger,
  OnModuleInit,
  OnModuleDestroy,
} from '@nestjs/common';
import { Worker, Job, Queue } from 'bullmq';
import IORedis from 'ioredis';
import { PrismaService } from '../../prisma/prisma.service';
import { TaskService } from './task.service';
import { AiProviderService } from '../ai-provider/ai-provider.service';
import { EventsGateway } from '../gateway/events.gateway';
import { AI_GENERATION_QUEUE, TaskType, TaskStatus } from './task.constants';
import {
  AI_RETRY_CONFIG,
  shouldRetry,
  POLL_CONFIG,
} from '../ai-provider/constants/retry.constants';

@Injectable()
export class TaskProcessor implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(TaskProcessor.name);
  private worker!: Worker;
  private queue!: Queue;

  constructor(
    private readonly taskService: TaskService,
    private readonly aiProviderService: AiProviderService,
    private readonly eventsGateway: EventsGateway,
    private readonly prisma: PrismaService,
  ) {}

  onModuleInit() {
    const connection = new IORedis(
      process.env.REDIS_URL || 'redis://localhost:6379',
      { maxRetriesPerRequest: null },
    );

    // 创建内部 Queue 引用，用于添加轮询子任务
    this.queue = new Queue(AI_GENERATION_QUEUE, {
      connection: connection.duplicate(),
      defaultJobOptions: AI_RETRY_CONFIG.defaultJobOptions,
    });

    this.worker = new Worker(
      AI_GENERATION_QUEUE,
      async (job: Job) => {
        await this.processJob(job);
      },
      {
        connection,
        concurrency: 3,
      },
    );

    this.worker.on('completed', (job) => {
      this.logger.log(`Job completed: ${job.id}`);
    });

    this.worker.on('failed', (job, err) => {
      this.logger.error(`Job failed: ${job?.id}`, err.message);
    });

    this.logger.log('Task processor initialized with AI provider integration');
  }

  async onModuleDestroy() {
    if (this.worker) {
      await this.worker.close();
    }
    if (this.queue) {
      await this.queue.close();
    }
  }

  private async processJob(job: Job) {
    const { taskId, pollExternalTaskId, pollAttempt } = job.data;

    // ── 轮询子流程 ──
    if (pollExternalTaskId) {
      return this.handlePoll(taskId, pollExternalTaskId, pollAttempt ?? 0);
    }

    // ── 主流程 ──
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task) {
      this.logger.warn(`Task not found: ${taskId}`);
      return;
    }

    if (!task.aiModelId) {
      await this.taskService.markFailed(taskId, 'No AI model configured for task');
      this.emitProgress(task, 0, 'failed');
      return;
    }

    // 标记运行中
    await this.taskService.markRunning(taskId);
    this.emitProgress(task, 0, 'running');

    try {
      const params = task.inputParams as Record<string, any>;

      switch (task.type) {
        case TaskType.IMAGE_GENERATION:
          await this.handleImageGeneration(task, params);
          break;
        case TaskType.VIDEO_GENERATION:
          await this.handleVideoGeneration(task, params);
          break;
        case TaskType.TTS_GENERATION:
          await this.handleTtsGeneration(task, params);
          break;
        default:
          throw new Error(`Unsupported task type: ${task.type}`);
      }
    } catch (error) {
      // 判断是否应重试（由 BullMQ 框架层面处理）
      if (!shouldRetry(error)) {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        await this.taskService.markFailed(taskId, msg);
        this.emitFailed(task, msg);
        return; // 不 throw，BullMQ 不会重试
      }

      const msg = error instanceof Error ? error.message : 'Unknown error';
      await this.taskService.markFailed(taskId, msg);
      this.emitFailed(task, msg);
      throw error; // throw 让 BullMQ 按 backoff 策略重试
    }
  }

  // ==================== 文生图 ====================

  private async handleImageGeneration(task: any, params: any) {
    const result = await this.aiProviderService.generateImage(
      task.aiModelId,
      {
        prompt: params.prompt,
        negativePrompt: params.negativePrompt,
        width: params.width,
        height: params.height,
      },
    );

    if (result.externalTaskId) {
      // 异步 API → 保存 externalTaskId，入轮询队列
      await this.prisma.task.update({
        where: { id: task.id },
        data: {
          outputResult: { externalTaskId: result.externalTaskId } as any,
        },
      });

      await this.queue.add(
        'poll',
        {
          taskId: task.id,
          pollExternalTaskId: result.externalTaskId,
          pollAttempt: 0,
        },
        { delay: POLL_CONFIG.intervalMs },
      );

      this.emitProgress(task, 10, 'running');
      return;
    }

    // 同步返回
    const uploadedUrls = await this.uploadImages(task, result.images);
    await this.updateAssetWithImage(task, uploadedUrls);
    await this.taskService.markCompleted(task.id, { images: uploadedUrls });
    this.emitCompleted(task, { images: uploadedUrls });
  }

  // ==================== 图生视频 ====================

  private async handleVideoGeneration(task: any, params: any) {
    const result = await this.aiProviderService.generateVideo(
      task.aiModelId,
      {
        imageUrl: params.imageUrl,
        prompt: params.prompt,
        duration: params.duration,
        aspectRatio: params.aspectRatio,
      },
    );

    if (result.externalTaskId) {
      await this.prisma.task.update({
        where: { id: task.id },
        data: {
          outputResult: { externalTaskId: result.externalTaskId } as any,
        },
      });

      await this.queue.add(
        'poll',
        {
          taskId: task.id,
          pollExternalTaskId: result.externalTaskId,
          pollAttempt: 0,
        },
        { delay: POLL_CONFIG.intervalMs },
      );

      this.emitProgress(task, 10, 'running');
      return;
    }

    // 同步返回（少见）
    if (result.videoUrl) {
      await this.updateStoryboardWithVideo(task, result.videoUrl);
      await this.taskService.markCompleted(task.id, {
        videoUrl: result.videoUrl,
      });
      this.emitCompleted(task, { videoUrl: result.videoUrl });
    }
  }

  // ==================== TTS 配音 ====================

  private async handleTtsGeneration(task: any, params: any) {
    const result = await this.aiProviderService.synthesizeSpeech(
      task.aiModelId,
      {
        text: params.text,
        voice: params.voice ?? 'alloy',
        speed: params.speed ?? 1.0,
      },
    );

    let audioUrl = result.audioUrl;

    // 如果返回的是 Buffer，需要保存到 Storage
    if (!audioUrl && result.audioBuffer) {
      audioUrl = await this.uploadAudioBuffer(task, result.audioBuffer);
    }

    if (audioUrl) {
      await this.updateStoryboardWithVoiceover(task, audioUrl);
      await this.taskService.markCompleted(task.id, {
        audioUrl,
        durationMs: result.durationMs,
      });
      this.emitCompleted(task, { audioUrl });
    }
  }

  // ==================== 轮询子流程 ====================

  private async handlePoll(
    taskId: string,
    externalTaskId: string,
    attempt: number,
  ) {
    const task = await this.prisma.task.findUnique({ where: { id: taskId } });
    if (!task || !task.aiModelId) {
      this.logger.warn(`Poll: task not found or no model: ${taskId}`);
      return;
    }

    // 任务已被取消
    if (task.status === TaskStatus.CANCELLED) {
      this.logger.log(`Poll: task cancelled, stopping: ${taskId}`);
      return;
    }

    try {
      let pollResult: any;

      if (task.type === TaskType.IMAGE_GENERATION) {
        pollResult = await this.aiProviderService.pollImageTask(
          task.aiModelId,
          externalTaskId,
        );
      } else if (task.type === TaskType.VIDEO_GENERATION) {
        pollResult = await this.aiProviderService.pollVideoTask(
          task.aiModelId,
          externalTaskId,
        );
      } else {
        this.logger.warn(`Poll: unsupported task type for polling: ${task.type}`);
        return;
      }

      switch (pollResult.status) {
        case 'completed':
          await this.handlePollCompleted(task, pollResult);
          break;

        case 'failed':
          await this.taskService.markFailed(
            taskId,
            pollResult.error ?? 'External task failed',
          );
          this.emitFailed(task, pollResult.error ?? 'External task failed');
          break;

        case 'pending':
        case 'processing':
          if (attempt >= POLL_CONFIG.maxAttempts) {
            await this.taskService.markFailed(
              taskId,
              'Polling timeout (10 minutes)',
            );
            this.emitFailed(task, 'Polling timeout');
            return;
          }

          // 更新进度
          if (pollResult.progress) {
            await this.taskService.updateProgress(taskId, pollResult.progress);
            this.emitProgress(task, pollResult.progress, 'running');
          }

          // 继续轮询
          await this.queue.add(
            'poll',
            {
              taskId,
              pollExternalTaskId: externalTaskId,
              pollAttempt: attempt + 1,
            },
            { delay: POLL_CONFIG.intervalMs },
          );
          break;
      }
    } catch (error) {
      // 轮询失败也可重试几次
      if (attempt < 5) {
        this.logger.warn(
          `Poll error (attempt ${attempt}): ${error instanceof Error ? error.message : error}`,
        );
        await this.queue.add(
          'poll',
          {
            taskId,
            pollExternalTaskId: externalTaskId,
            pollAttempt: attempt + 1,
          },
          { delay: POLL_CONFIG.intervalMs * 2 },
        );
      } else {
        const msg = error instanceof Error ? error.message : 'Unknown error';
        await this.taskService.markFailed(taskId, `Poll error: ${msg}`);
        this.emitFailed(task, msg);
      }
    }
  }

  private async handlePollCompleted(task: any, pollResult: any) {
    if (
      task.type === TaskType.IMAGE_GENERATION &&
      pollResult.result?.images?.length
    ) {
      const uploadedUrls = await this.uploadImages(
        task,
        pollResult.result.images,
      );
      await this.updateAssetWithImage(task, uploadedUrls);
      await this.taskService.markCompleted(task.id, { images: uploadedUrls });
      this.emitCompleted(task, { images: uploadedUrls });
    } else if (
      task.type === TaskType.VIDEO_GENERATION &&
      pollResult.result?.videoUrl
    ) {
      // 下载远端视频，上传到本地 Storage
      const localUrl = await this.downloadAndSaveFile(
        pollResult.result.videoUrl,
        'mp4',
      );
      await this.updateStoryboardWithVideo(task, localUrl);
      await this.taskService.markCompleted(task.id, { videoUrl: localUrl });
      this.emitCompleted(task, { videoUrl: localUrl });
    }
  }

  // ==================== 业务数据更新 ====================

  /**
   * 更新 Asset 表：创建新版本，更新当前图片
   */
  private async updateAssetWithImage(task: any, imageUrls: string[]) {
    if (task.targetType !== 'asset' || !task.targetId || !imageUrls.length) {
      return;
    }

    const asset = await this.prisma.asset.findUnique({
      where: { id: task.targetId },
      include: { versions: { orderBy: { version: 'desc' }, take: 1 } },
    });
    if (!asset) return;

    const nextVersion = (asset.versions[0]?.version ?? 0) + 1;
    const imageUrl = imageUrls[0]!;

    await this.prisma.$transaction([
      this.prisma.assetVersion.create({
        data: {
          assetId: asset.id,
          imageUrl,
          imagePrompt: (task.inputParams as any)?.prompt ?? null,
          version: nextVersion,
          isSelected: true,
        },
      }),
      // 取消旧版本的 isSelected
      this.prisma.assetVersion.updateMany({
        where: { assetId: asset.id, version: { not: nextVersion } },
        data: { isSelected: false },
      }),
      this.prisma.asset.update({
        where: { id: asset.id },
        data: {
          currentImageUrl: imageUrl,
          status: 'generated',
        },
      }),
    ]);
  }

  /**
   * 更新 Storyboard 表的视频字段
   */
  private async updateStoryboardWithVideo(task: any, videoUrl: string) {
    if (task.targetType !== 'storyboard' || !task.targetId) return;

    await this.prisma.storyboard.update({
      where: { id: task.targetId },
      data: {
        videoUrl,
        status: 'video_ready',
      },
    });
  }

  /**
   * 更新 Storyboard 表的配音字段
   */
  private async updateStoryboardWithVoiceover(task: any, audioUrl: string) {
    if (task.targetType !== 'storyboard' || !task.targetId) return;

    await this.prisma.storyboard.update({
      where: { id: task.targetId },
      data: {
        voiceoverUrl: audioUrl,
        status: 'voiceover_ready',
      },
    });
  }

  // ==================== 文件上传辅助 ====================

  /**
   * 上传 AI 生成的图片（支持 URL 和 base64）
   */
  private async uploadImages(
    _task: any,
    images: Array<{ url?: string; base64?: string }>,
  ): Promise<string[]> {
    const urls: string[] = [];

    for (const img of images) {
      if (img.url) {
        // 远端 URL → 下载后上传到本地 Storage
        const localUrl = await this.downloadAndSaveFile(img.url, 'png');
        urls.push(localUrl);
      } else if (img.base64) {
        // base64 → 转为 Buffer → 保存
        const buffer = Buffer.from(img.base64, 'base64');
        const localUrl = await this.saveBuffer(buffer, 'png');
        urls.push(localUrl);
      }
    }

    return urls;
  }

  /**
   * 上传音频 Buffer
   */
  private async uploadAudioBuffer(
    _task: any,
    buffer: Buffer,
  ): Promise<string> {
    return this.saveBuffer(buffer, 'mp3');
  }

  /**
   * 下载远端文件并保存到本地 Storage
   */
  private async downloadAndSaveFile(
    url: string,
    ext: string,
  ): Promise<string> {
    try {
      const response = await fetch(url, {
        signal: AbortSignal.timeout(120_000),
      });

      if (!response.ok) {
        throw new Error(`Download failed: HTTP ${response.status}`);
      }

      const buffer = Buffer.from(await response.arrayBuffer());
      return this.saveBuffer(buffer, ext);
    } catch (error) {
      this.logger.error(
        `Failed to download file from ${url}: ${error instanceof Error ? error.message : error}`,
      );
      // 返回原始 URL 作为 fallback
      return url;
    }
  }

  /**
   * 保存 Buffer 到磁盘（复用 StorageService 的存储路径约定）
   */
  private async saveBuffer(buffer: Buffer, ext: string): Promise<string> {
    const { randomUUID } = await import('crypto');
    const path = await import('path');
    const fs = await import('fs/promises');

    const now = new Date();
    const dateDir = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const filename = `${randomUUID()}.${ext}`;

    const baseDir = path.resolve(process.cwd(), 'storage/uploads');
    const dirPath = path.join(baseDir, dateDir);
    await fs.mkdir(dirPath, { recursive: true });

    const filePath = path.join(dirPath, filename);
    await fs.writeFile(filePath, buffer);

    this.logger.log(`File saved: ${filePath} (${buffer.length} bytes)`);
    return `/files/uploads/${dateDir}/${filename}`;
  }

  // ==================== WebSocket 推送 ====================

  private emitProgress(task: any, progress: number, status: string) {
    if (task.createdBy) {
      this.eventsGateway.emitTaskProgress(
        task.createdBy,
        task.id,
        progress,
        status,
      );
    }
  }

  private emitCompleted(task: any, result: any) {
    if (task.createdBy) {
      this.eventsGateway.emitTaskCompleted(task.createdBy, task.id, result);
    }
  }

  private emitFailed(task: any, error: string) {
    if (task.createdBy) {
      this.eventsGateway.emitTaskFailed(task.createdBy, task.id, error);
    }
  }
}
