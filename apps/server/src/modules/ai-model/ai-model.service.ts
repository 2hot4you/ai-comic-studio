import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateAiModelDto } from './dto/create-ai-model.dto';
import { UpdateAiModelDto } from './dto/update-ai-model.dto';
import { QueryAiModelDto } from './dto/query-ai-model.dto';

@Injectable()
export class AiModelService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 简单 base64 编码（MVP 阶段）
   */
  private encryptApiKey(apiKey: string): string {
    return Buffer.from(apiKey).toString('base64');
  }

  /**
   * base64 解码
   */
  private decryptApiKey(encrypted: string): string {
    return Buffer.from(encrypted, 'base64').toString('utf-8');
  }

  /**
   * 掩码处理 apiKey，只显示前4后4位
   */
  private maskApiKey(encrypted: string): string {
    const decrypted = this.decryptApiKey(encrypted);
    if (decrypted.length <= 8) {
      return '****';
    }
    return `${decrypted.slice(0, 4)}${'*'.repeat(decrypted.length - 8)}${decrypted.slice(-4)}`;
  }

  /**
   * 模型列表（按 type 分组）
   */
  async findAll(query: QueryAiModelDto) {
    const where: Record<string, unknown> = {};
    if (query.type) {
      where.type = query.type;
    }

    const models = await this.prisma.aiModel.findMany({
      where,
      orderBy: [{ type: 'asc' }, { isDefault: 'desc' }, { createdAt: 'desc' }],
    });

    // 掩码 apiKey
    const maskedModels = models.map((m) => ({
      ...m,
      apiKeyEncrypted: undefined,
      apiKeyMasked: this.maskApiKey(m.apiKeyEncrypted),
    }));

    // 按 type 分组
    const grouped: Record<string, typeof maskedModels> = {};
    for (const model of maskedModels) {
      if (!grouped[model.type]) {
        grouped[model.type] = [];
      }
      grouped[model.type]!.push(model);
    }

    return grouped;
  }

  /**
   * 添加模型
   */
  async create(dto: CreateAiModelDto) {
    const model = await this.prisma.aiModel.create({
      data: {
        name: dto.name,
        type: dto.type,
        provider: dto.provider,
        endpoint: dto.endpoint,
        apiKeyEncrypted: this.encryptApiKey(dto.apiKey),
        modelId: dto.modelId,
        defaultParams: dto.defaultParams ?? undefined,
        isDefault: dto.isDefault ?? false,
        isEnabled: dto.isEnabled ?? true,
      },
    });

    // 如果设为默认，取消同 type 其他的默认
    if (model.isDefault) {
      await this.prisma.aiModel.updateMany({
        where: { type: model.type, id: { not: model.id }, isDefault: true },
        data: { isDefault: false },
      });
    }

    return {
      ...model,
      apiKeyEncrypted: undefined,
      apiKeyMasked: this.maskApiKey(model.apiKeyEncrypted),
    };
  }

  /**
   * 模型详情
   */
  async findOne(id: string) {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }
    return {
      ...model,
      apiKeyEncrypted: undefined,
      apiKeyMasked: this.maskApiKey(model.apiKeyEncrypted),
    };
  }

  /**
   * 编辑模型
   */
  async update(id: string, dto: UpdateAiModelDto) {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.type !== undefined) data.type = dto.type;
    if (dto.provider !== undefined) data.provider = dto.provider;
    if (dto.endpoint !== undefined) data.endpoint = dto.endpoint;
    if (dto.apiKey !== undefined) data.apiKeyEncrypted = this.encryptApiKey(dto.apiKey);
    if (dto.modelId !== undefined) data.modelId = dto.modelId;
    if (dto.defaultParams !== undefined) data.defaultParams = dto.defaultParams;
    if (dto.isDefault !== undefined) data.isDefault = dto.isDefault;
    if (dto.isEnabled !== undefined) data.isEnabled = dto.isEnabled;

    const updated = await this.prisma.aiModel.update({ where: { id }, data });
    return {
      ...updated,
      apiKeyEncrypted: undefined,
      apiKeyMasked: this.maskApiKey(updated.apiKeyEncrypted),
    };
  }

  /**
   * 删除模型
   */
  async remove(id: string) {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }
    await this.prisma.aiModel.delete({ where: { id } });
  }

  /**
   * 测试连接 — HTTP GET endpoint，测延迟
   */
  async testConnection(id: string) {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }

    const start = Date.now();
    try {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 10000);

      await fetch(model.endpoint, {
        method: 'GET',
        signal: controller.signal,
        headers: { 'User-Agent': 'ai-comic-studio/health-check' },
      });

      clearTimeout(timeout);
      const latencyMs = Date.now() - start;

      const updated = await this.prisma.aiModel.update({
        where: { id },
        data: {
          status: 'available',
          lastTestedAt: new Date(),
          latencyMs,
        },
      });

      return {
        status: 'available',
        latencyMs,
        lastTestedAt: updated.lastTestedAt,
      };
    } catch (error) {
      const latencyMs = Date.now() - start;

      await this.prisma.aiModel.update({
        where: { id },
        data: {
          status: 'unavailable',
          lastTestedAt: new Date(),
          latencyMs,
        },
      });

      return {
        status: 'unavailable',
        latencyMs,
        error: error instanceof Error ? error.message : 'Unknown error',
        lastTestedAt: new Date(),
      };
    }
  }

  /**
   * 设为默认模型
   */
  async setDefault(id: string) {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }

    return this.prisma.$transaction(async (tx) => {
      // 取消同 type 所有 isDefault
      await tx.aiModel.updateMany({
        where: { type: model.type, isDefault: true },
        data: { isDefault: false },
      });

      // 设当前为默认
      const updated = await tx.aiModel.update({
        where: { id },
        data: { isDefault: true },
      });

      return {
        ...updated,
        apiKeyEncrypted: undefined,
        apiKeyMasked: this.maskApiKey(updated.apiKeyEncrypted),
      };
    });
  }

  /**
   * 启用/禁用
   */
  async toggle(id: string, isEnabled?: boolean) {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }

    const newValue = typeof isEnabled === 'boolean' ? isEnabled : !model.isEnabled;

    const updated = await this.prisma.aiModel.update({
      where: { id },
      data: { isEnabled: newValue },
    });

    return {
      ...updated,
      apiKeyEncrypted: undefined,
      apiKeyMasked: this.maskApiKey(updated.apiKeyEncrypted),
    };
  }

  /**
   * 获取可用模型列表（非 admin，不含 apiKey）
   */
  async findAvailable(query: QueryAiModelDto) {
    const where: Record<string, unknown> = { isEnabled: true };
    if (query.type) {
      where.type = query.type;
    }

    const models = await this.prisma.aiModel.findMany({
      where,
      select: {
        id: true,
        name: true,
        type: true,
        provider: true,
        modelId: true,
        defaultParams: true,
        isDefault: true,
        status: true,
        latencyMs: true,
      },
      orderBy: [{ type: 'asc' }, { isDefault: 'desc' }, { name: 'asc' }],
    });

    return models;
  }

  /**
   * 获取解密后的 apiKey（内部使用，供其他 service 调用）
   */
  async getDecryptedApiKey(id: string): Promise<string> {
    const model = await this.prisma.aiModel.findUnique({ where: { id } });
    if (!model) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '模型不存在' });
    }
    return this.decryptApiKey(model.apiKeyEncrypted);
  }
}
