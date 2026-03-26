import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateSettingsDto } from './dto/update-settings.dto';

/** 系统默认设置 */
const DEFAULT_SETTINGS: Record<string, unknown> = {
  siteName: 'AI Comic Studio',
  logoUrl: '',
  storageType: 'local',
  maxConcurrentTasks: 5,
  defaultVisualStyle: 'anime',
  defaultLanguage: 'zh-CN',
  defaultAspectRatio: '16:9',
};

@Injectable()
export class SystemSettingService {
  private readonly logger = new Logger(SystemSettingService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * 获取所有系统设置
   */
  async findAll(): Promise<Record<string, unknown>> {
    const rows = await this.prisma.systemSetting.findMany();

    // 合并默认值与数据库值
    const result: Record<string, unknown> = { ...DEFAULT_SETTINGS };
    for (const row of rows) {
      result[row.key] = row.value;
    }

    return result;
  }

  /**
   * 获取单个设置值
   */
  async get(key: string): Promise<unknown> {
    const row = await this.prisma.systemSetting.findUnique({
      where: { key },
    });
    return row ? row.value : DEFAULT_SETTINGS[key] ?? null;
  }

  /**
   * 批量更新设置
   */
  async update(dto: UpdateSettingsDto, updatedBy: string): Promise<Record<string, unknown>> {
    const entries = Object.entries(dto).filter(
      ([, value]) => value !== undefined,
    );

    if (entries.length === 0) {
      return this.findAll();
    }

    // 使用事务批量 upsert
    await this.prisma.$transaction(
      entries.map(([key, value]) =>
        this.prisma.systemSetting.upsert({
          where: { key },
          update: { value: value as any, updatedBy },
          create: { key, value: value as any, updatedBy },
        }),
      ),
    );

    this.logger.log(`System settings updated by ${updatedBy}: ${entries.map(([k]) => k).join(', ')}`);

    return this.findAll();
  }

  /**
   * 测试存储连接（S3/OSS）
   */
  async testStorageConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const storageType = await this.get('storageType');

      if (storageType === 'local') {
        return { success: true };
      }

      // TODO: 实现 S3/OSS 连接测试
      // 目前返回占位结果
      return { success: true };
    } catch (error) {
      this.logger.error('Storage connection test failed', error);
      return {
        success: false,
        error: error instanceof Error ? error.message : '连接测试失败',
      };
    }
  }
}
