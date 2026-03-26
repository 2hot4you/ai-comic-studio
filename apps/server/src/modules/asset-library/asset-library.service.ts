import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryAssetLibraryDto } from './dto/query-asset-library.dto';

@Injectable()
export class AssetLibraryService {
  constructor(private readonly prisma: PrismaService) {}

  /**
   * 全局资产库列表（跨项目，只包含已确认的资产）
   */
  async findAll(query: QueryAssetLibraryDto) {
    const {
      page = 1,
      pageSize = 20,
      sort = 'createdAt',
      order = 'desc',
      search,
      type,
      tags,
      projectId,
    } = query;

    const where: Record<string, unknown> = {
      isGlobal: true,
      status: 'confirmed',
    };

    if (type) where.type = type;
    if (projectId) where.projectId = projectId;

    // 标签筛选（hasSome = 包含任意一个）
    if (tags) {
      const tagList = typeof tags === 'string'
        ? tags.split(',').map((t) => t.trim()).filter(Boolean)
        : tags;
      if (tagList.length > 0) {
        where.tags = { hasSome: tagList };
      }
    }

    // 关键词搜索
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.asset.findMany({
        where,
        include: {
          project: {
            select: {
              id: true,
              name: true,
            },
          },
        },
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.asset.count({ where }),
    ]);

    return {
      data: items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 全局资产统计
   */
  async stats() {
    const where = { isGlobal: true, status: 'confirmed' };

    const [character, scene, prop] = await Promise.all([
      this.prisma.asset.count({ where: { ...where, type: 'character' } }),
      this.prisma.asset.count({ where: { ...where, type: 'scene' } }),
      this.prisma.asset.count({ where: { ...where, type: 'prop' } }),
    ]);

    return { character, scene, prop };
  }

  /**
   * 资产详情（含版本列表）
   */
  async findOne(id: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      include: {
        versions: {
          orderBy: { version: 'desc' },
        },
        project: {
          select: {
            id: true,
            name: true,
          },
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

  /**
   * 更新资产
   */
  async update(id: string, dto: { name?: string; description?: string; imagePrompt?: string; tags?: string[] }) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '资产不存在' });
    }

    return this.prisma.asset.update({
      where: { id },
      data: dto,
    });
  }

  /**
   * 删除资产
   */
  async remove(id: string) {
    const asset = await this.prisma.asset.findUnique({ where: { id } });
    if (!asset) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '资产不存在' });
    }

    await this.prisma.asset.delete({ where: { id } });
  }

  /**
   * 获取资产使用记录
   */
  async getUsage(id: string) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      include: {
        storyboards: {
          include: {
            storyboard: {
              select: {
                id: true,
                sortOrder: true,
                episode: {
                  select: {
                    id: true,
                    title: true,
                    season: {
                      select: {
                        project: {
                          select: {
                            id: true,
                            name: true,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!asset) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '资产不存在' });
    }

    // 按 project + episode 分组
    const usageMap = new Map<string, {
      projectId: string;
      projectName: string;
      episodeId: string;
      episodeName: string;
      storyboardCount: number;
    }>();

    for (const sa of asset.storyboards) {
      const ep = sa.storyboard.episode;
      const proj = ep.season.project;
      const key = `${proj.id}-${ep.id}`;
      const existing = usageMap.get(key);
      if (existing) {
        existing.storyboardCount++;
      } else {
        usageMap.set(key, {
          projectId: proj.id,
          projectName: proj.name,
          episodeId: ep.id,
          episodeName: ep.title,
          storyboardCount: 1,
        });
      }
    }

    return Array.from(usageMap.values());
  }

  /**
   * 给资产批量添加标签
   */
  async addTags(id: string, tags: string[]) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      select: { id: true, tags: true },
    });

    if (!asset) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '资产不存在' });
    }

    const newTags = tags.filter((t) => !asset.tags.includes(t));
    if (newTags.length === 0) return asset;

    return this.prisma.asset.update({
      where: { id },
      data: {
        tags: [...asset.tags, ...newTags],
      },
    });
  }

  /**
   * 批量删除资产标签
   */
  async removeTags(id: string, tags: string[]) {
    const asset = await this.prisma.asset.findUnique({
      where: { id },
      select: { id: true, tags: true },
    });

    if (!asset) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '资产不存在' });
    }

    const remaining = asset.tags.filter((t) => !tags.includes(t));
    return this.prisma.asset.update({
      where: { id },
      data: { tags: remaining },
    });
  }
}
