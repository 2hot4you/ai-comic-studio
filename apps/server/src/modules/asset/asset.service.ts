import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TaskService } from '../task/task.service';
import { AiProviderService } from '../ai-provider/ai-provider.service';
import { AiCapability } from '../ai-provider/types/ai-capability.enum';
import { CreateAssetDto } from './dto/create-asset.dto';
import { UpdateAssetDto } from './dto/update-asset.dto';
import { QueryAssetDto } from './dto/query-asset.dto';
import { GenerateImageDto } from './dto/generate-image.dto';
import { TaskType } from '../task/task.constants';

@Injectable()
export class AssetService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly taskService: TaskService,
    private readonly aiProviderService: AiProviderService,
  ) {}

  // ==================== 已有 CRUD 方法（不变）====================

  async findByEpisode(episodeId: string, type?: string) {
    const episode = await this.prisma.episode.findUnique({
      where: { id: episodeId },
    });

    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    const where: Record<string, unknown> = { episodeId };
    if (type) {
      where.type = type;
    }

    return this.prisma.asset.findMany({
      where,
      orderBy: { createdAt: 'desc' },
    });
  }

  async create(episodeId: string, dto: CreateAssetDto) {
    const episode = await this.prisma.episode.findUnique({
      where: { id: episodeId },
    });

    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    return this.prisma.asset.create({
      data: {
        projectId: episode.projectId,
        episodeId,
        type: dto.type,
        name: dto.name,
        description: dto.description,
        imagePrompt: dto.imagePrompt,
        tags: dto.tags ?? [],
        metadata: dto.metadata ?? undefined,
      },
    });
  }

  async findOne(id: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { version: 'desc' },
        },
      },
    });

    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    return asset;
  }

  async update(id: string, dto: UpdateAssetDto) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.imagePrompt !== undefined) data.imagePrompt = dto.imagePrompt;
    if (dto.tags !== undefined) data.tags = dto.tags;
    if (dto.metadata !== undefined) data.metadata = dto.metadata;

    return this.prisma.asset.update({
      where: { id },
      data,
    });
  }

  async remove(id: string) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    await this.prisma.asset.delete({ where: { id } });
    return;
  }

  async confirm(id: string) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    return this.prisma.asset.update({
      where: { id },
      data: {
        status: 'confirmed',
        isGlobal: true,
      },
    });
  }

  async findVersions(assetId: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    return this.prisma.assetVersion.findMany({
      where: { assetId },
      orderBy: { version: 'desc' },
    });
  }

  async selectVersion(assetId: string, versionId: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id: assetId },
    });

    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    const version = await this.prisma.assetVersion.findUnique({
      where: { id: versionId },
    });

    if (!version || version.assetId !== assetId) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '版本不存在',
      });
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.assetVersion.updateMany({
        where: { assetId },
        data: { isSelected: false },
      });

      await tx.assetVersion.update({
        where: { id: versionId },
        data: { isSelected: true },
      });

      const updated = await tx.asset.update({
        where: { id: assetId },
        data: { currentImageUrl: version.imageUrl },
      });

      return updated;
    });
  }

  async findLibrary(query: QueryAssetDto) {
    const { page = 1, pageSize = 20, sort = 'createdAt', order = 'desc', search, type, projectId } = query;

    const where: Record<string, unknown> = { isGlobal: true };

    if (type) {
      where.type = type;
    }

    if (projectId) {
      where.projectId = projectId;
    }

    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.asset.findMany({
        where,
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.asset.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  // ==================== Sprint 4: AI 生图 ====================

  /**
   * 资产生图 — 提交到 BullMQ 队列异步执行
   */
  async generateImage(id: string, dto: GenerateImageDto, userId: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      include: { project: { select: { id: true } } },
    });

    if (!asset) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '资产不存在',
      });
    }

    const prompt = dto.prompt ?? asset.imagePrompt;
    if (!prompt) {
      throw new NotFoundException({
        code: 'BAD_REQUEST',
        message: '请提供图片提示词或先设置资产的 imagePrompt',
      });
    }

    // 确定模型 ID
    const modelId =
      dto.modelId ??
      (await this.aiProviderService.getDefaultModelId(AiCapability.TEXT_TO_IMAGE));

    // 创建异步任务
    const task = await this.taskService.createTask({
      type: TaskType.IMAGE_GENERATION,
      inputParams: {
        prompt,
        negativePrompt: dto.negativePrompt,
        width: dto.width,
        height: dto.height,
      },
      createdBy: userId,
      projectId: asset.projectId,
      episodeId: asset.episodeId ?? undefined,
      targetId: asset.id,
      targetType: 'asset',
      aiModelId: modelId,
    });

    // 更新资产状态为生成中
    await this.prisma.asset.update({
      where: { id },
      data: { status: 'generating' },
    });

    return task;
  }
}
