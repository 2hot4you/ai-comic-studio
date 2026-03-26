import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSeasonDto } from './dto/create-season.dto';
import { UpdateSeasonDto } from './dto/update-season.dto';

@Injectable()
export class SeasonService {
  constructor(private readonly prisma: PrismaService) {}

  async findAllByProject(projectId: string) {
    // 验证项目存在
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException({
        code: 'PROJECT_NOT_FOUND',
        message: '项目不存在',
      });
    }

    const seasons = await this.prisma.season.findMany({
      where: { projectId },
      include: {
        episodes: {
          orderBy: { sortOrder: 'asc' },
        },
      },
      orderBy: { sortOrder: 'asc' },
    });

    return seasons;
  }

  async create(projectId: string, dto: CreateSeasonDto) {
    // 验证项目存在
    const project = await this.prisma.project.findUnique({
      where: { id: projectId },
    });
    if (!project) {
      throw new NotFoundException({
        code: 'PROJECT_NOT_FOUND',
        message: '项目不存在',
      });
    }

    // 如果没有指定排序序号，自动计算
    let sortOrder = dto.sortOrder;
    if (sortOrder === undefined) {
      const maxSeason = await this.prisma.season.findFirst({
        where: { projectId },
        orderBy: { sortOrder: 'desc' },
        select: { sortOrder: true },
      });
      sortOrder = (maxSeason?.sortOrder ?? -1) + 1;
    }

    const season = await this.prisma.season.create({
      data: {
        projectId,
        name: dto.name,
        sortOrder,
      },
      include: {
        episodes: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return season;
  }

  async update(id: string, dto: UpdateSeasonDto) {
    const season = await this.prisma.season.findUnique({ where: { id } });
    if (!season) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '季不存在',
      });
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;

    const updated = await this.prisma.season.update({
      where: { id },
      data,
      include: {
        episodes: {
          orderBy: { sortOrder: 'asc' },
        },
      },
    });

    return updated;
  }

  async remove(id: string) {
    const season = await this.prisma.season.findUnique({ where: { id } });
    if (!season) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '季不存在',
      });
    }

    await this.prisma.season.delete({ where: { id } });

    return;
  }

  async updateEpisodeSort(id: string, episodeIds: string[]) {
    const season = await this.prisma.season.findUnique({ where: { id } });
    if (!season) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '季不存在',
      });
    }

    // 批量更新集排序
    const updates = episodeIds.map((episodeId, index) =>
      this.prisma.episode.update({
        where: { id: episodeId },
        data: { sortOrder: index },
      }),
    );

    await this.prisma.$transaction(updates);

    return { message: '排序更新成功' };
  }
}
