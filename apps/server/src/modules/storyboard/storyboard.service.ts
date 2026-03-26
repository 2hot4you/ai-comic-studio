import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TaskService } from '../task/task.service';
import { AiProviderService } from '../ai-provider/ai-provider.service';
import { AiCapability } from '../ai-provider/types/ai-capability.enum';
import { AiProviderError } from '../ai-provider/errors/ai-provider.error';
import { CreateStoryboardDto } from './dto/create-storyboard.dto';
import { UpdateStoryboardDto } from './dto/update-storyboard.dto';
import { SortStoryboardsDto } from './dto/sort-storyboards.dto';
import {
  GenerateVideoDto,
  GenerateVoiceoverDto,
  BatchGenerateVideosDto,
} from './dto/generate-media.dto';
import { TaskType } from '../task/task.constants';

@Injectable()
export class StoryboardService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly taskService: TaskService,
    private readonly aiProviderService: AiProviderService,
  ) {}

  // ==================== 已有 CRUD 方法（不变）====================

  async findAll(episodeId: string) {
    return this.prisma.storyboard.findMany({
      where: { episodeId },
      orderBy: { sortOrder: 'asc' },
      include: {
        assets: {
          include: { asset: true },
        },
      },
    });
  }

  async create(episodeId: string, dto: CreateStoryboardDto) {
    const { assetIds, ...data } = dto;

    const maxSort = await this.prisma.storyboard.aggregate({
      where: { episodeId },
      _max: { sortOrder: true },
    });
    const sortOrder = (maxSort._max.sortOrder ?? 0) + 1;

    return this.prisma.storyboard.create({
      data: {
        ...data,
        episodeId,
        sortOrder,
        ...(assetIds?.length && {
          assets: {
            create: assetIds.map((assetId) => ({ assetId })),
          },
        }),
      },
      include: {
        assets: {
          include: { asset: true },
        },
      },
    });
  }

  async update(id: string, dto: UpdateStoryboardDto) {
    const existing = await this.prisma.storyboard.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '分镜不存在',
      });
    }

    const { assetIds, ...data } = dto;

    if (assetIds !== undefined) {
      return this.prisma.$transaction(async (tx) => {
        await tx.storyboardAsset.deleteMany({
          where: { storyboardId: id },
        });

        return tx.storyboard.update({
          where: { id },
          data: {
            ...data,
            ...(assetIds.length && {
              assets: {
                create: assetIds.map((assetId) => ({ assetId })),
              },
            }),
          },
          include: {
            assets: {
              include: { asset: true },
            },
          },
        });
      });
    }

    return this.prisma.storyboard.update({
      where: { id },
      data,
      include: {
        assets: {
          include: { asset: true },
        },
      },
    });
  }

  async remove(id: string) {
    const existing = await this.prisma.storyboard.findUnique({
      where: { id },
    });
    if (!existing) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '分镜不存在',
      });
    }

    return this.prisma.storyboard.delete({ where: { id } });
  }

  async sort(_episodeId: string, dto: SortStoryboardsDto) {
    return this.prisma.$transaction(
      dto.items.map((item) =>
        this.prisma.storyboard.update({
          where: { id: item.id },
          data: { sortOrder: item.sortOrder },
        }),
      ),
    );
  }

  // ==================== Sprint 4: AI 生成 ====================

  /**
   * 分镜生视频 — 提交到 BullMQ 队列
   */
  async generateVideo(id: string, dto: GenerateVideoDto, userId: string) {
    const storyboard = await this.prisma.storyboard.findUnique({
      where: { id },
      include: {
        episode: { select: { id: true, projectId: true, aspectRatio: true } },
        assets: { include: { asset: true } },
      },
    });

    if (!storyboard) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '分镜不存在',
      });
    }

    // 需要有参考图才能生视频
    const refImage = this.getStoryboardReferenceImage(storyboard);
    if (!refImage) {
      throw new BadRequestException({
        code: 'BAD_REQUEST',
        message: '分镜缺少参考图，请先生成或上传图片',
      });
    }

    const modelId =
      dto.modelId ??
      storyboard.videoModelId ??
      (await this.aiProviderService.getDefaultModelId(
        AiCapability.IMAGE_TO_VIDEO,
      ));

    const task = await this.taskService.createTask({
      type: TaskType.VIDEO_GENERATION,
      inputParams: {
        imageUrl: refImage,
        prompt: dto.prompt ?? storyboard.actionDescription ?? '',
        duration: dto.duration ?? storyboard.duration ?? 5,
        aspectRatio: storyboard.episode.aspectRatio ?? '16:9',
      },
      createdBy: userId,
      projectId: storyboard.episode.projectId,
      episodeId: storyboard.episodeId,
      targetId: storyboard.id,
      targetType: 'storyboard',
      aiModelId: modelId,
    });

    // 更新分镜状态
    await this.prisma.storyboard.update({
      where: { id },
      data: { status: 'generating_video' },
    });

    return task;
  }

  /**
   * 配音生成 — 提交到 BullMQ 队列
   */
  async generateVoiceover(
    id: string,
    dto: GenerateVoiceoverDto,
    userId: string,
  ) {
    const storyboard = await this.prisma.storyboard.findUnique({
      where: { id },
      include: {
        episode: { select: { id: true, projectId: true } },
      },
    });

    if (!storyboard) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '分镜不存在',
      });
    }

    // 获取台词文本
    const dialogue = storyboard.dialogue as any;
    const text = dialogue?.text;
    if (!text) {
      throw new BadRequestException({
        code: 'BAD_REQUEST',
        message: '分镜没有台词，无法生成配音',
      });
    }

    const modelId =
      dto.modelId ??
      (await this.aiProviderService.getDefaultModelId(
        AiCapability.TEXT_TO_SPEECH,
      ));

    const task = await this.taskService.createTask({
      type: TaskType.TTS_GENERATION,
      inputParams: {
        text,
        voice: dto.voice ?? 'alloy',
        speed: dto.speed ?? 1.0,
      },
      createdBy: userId,
      projectId: storyboard.episode.projectId,
      episodeId: storyboard.episodeId,
      targetId: storyboard.id,
      targetType: 'storyboard',
      aiModelId: modelId,
    });

    await this.prisma.storyboard.update({
      where: { id },
      data: { status: 'generating_voiceover' },
    });

    return task;
  }

  /**
   * 批量生成视频 — 为该集所有分镜提交生视频任务
   */
  async batchGenerateVideos(
    episodeId: string,
    dto: BatchGenerateVideosDto,
    userId: string,
  ) {
    const episode = await this.prisma.episode.findUnique({
      where: { id: episodeId },
    });

    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    const storyboards = await this.prisma.storyboard.findMany({
      where: { episodeId },
      orderBy: { sortOrder: 'asc' },
      include: {
        assets: { include: { asset: true } },
      },
    });

    let modelId: string;
    try {
      modelId =
        dto.videoModelId ??
        (await this.aiProviderService.getDefaultModelId(
          AiCapability.IMAGE_TO_VIDEO,
        ));
    } catch (error) {
      if (error instanceof AiProviderError && error.code === 'NO_DEFAULT_MODEL') {
        throw new BadRequestException({
          code: 'BAD_REQUEST',
          message: '未配置默认的图生视频模型，请先在管理后台添加并启用模型',
        });
      }
      throw error;
    }

    const tasks = [];

    for (const storyboard of storyboards) {
      const refImage = this.getStoryboardReferenceImage(storyboard);
      if (!refImage) {
        // 跳过没有参考图的分镜
        continue;
      }

      const task = await this.taskService.createTask({
        type: TaskType.VIDEO_GENERATION,
        inputParams: {
          imageUrl: refImage,
          prompt:
            dto.defaultPrompt ?? storyboard.actionDescription ?? '',
          duration: dto.duration ?? storyboard.duration ?? 5,
          aspectRatio: episode.aspectRatio ?? '16:9',
        },
        createdBy: userId,
        projectId: episode.projectId,
        episodeId: episode.id,
        targetId: storyboard.id,
        targetType: 'storyboard',
        aiModelId: modelId,
      });

      tasks.push(task);

      await this.prisma.storyboard.update({
        where: { id: storyboard.id },
        data: { status: 'generating_video' },
      });
    }

    return {
      totalStoryboards: storyboards.length,
      tasksCreated: tasks.length,
      tasks,
    };
  }

  // ==================== 辅助方法 ====================

  /**
   * 获取分镜的参考图 URL（优先取关联资产的当前图片）
   */
  private getStoryboardReferenceImage(storyboard: any): string | null {
    // 优先用关联资产中的第一张图片
    if (storyboard.assets?.length) {
      for (const sa of storyboard.assets) {
        if (sa.asset?.currentImageUrl) {
          return sa.asset.currentImageUrl;
        }
      }
    }
    return null;
  }
}
