import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateEpisodeDto } from './dto/create-episode.dto';
import { UpdateEpisodeDto } from './dto/update-episode.dto';

@Injectable()
export class EpisodeService {
  constructor(private readonly prisma: PrismaService) {}

  async create(seasonId: string, dto: CreateEpisodeDto) {
    const season = await this.prisma.season.findUnique({
      where: { id: seasonId },
      include: { episodes: true },
    });

    if (!season) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '季不存在',
      });
    }

    // 自动计算集序号
    const maxEpisodeNumber = season.episodes.reduce(
      (max, ep) => Math.max(max, ep.episodeNumber),
      0,
    );

    // 自动计算排序序号
    let sortOrder = dto.sortOrder;
    if (sortOrder === undefined) {
      const maxSort = season.episodes.reduce(
        (max, ep) => Math.max(max, ep.sortOrder),
        -1,
      );
      sortOrder = maxSort + 1;
    }

    const episode = await this.prisma.episode.create({
      data: {
        seasonId,
        projectId: season.projectId,
        title: dto.title,
        episodeNumber: maxEpisodeNumber + 1,
        sortOrder,
      },
    });

    return episode;
  }

  async findOne(id: string) {
    const episode = await this.prisma.episode.findUnique({
      where: { id },
      include: {
        season: {
          select: { id: true, name: true, projectId: true },
        },
      },
    });

    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    return episode;
  }

  async update(id: string, dto: UpdateEpisodeDto) {
    const episode = await this.prisma.episode.findUnique({ where: { id } });
    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    const data: Record<string, unknown> = {};
    if (dto.title !== undefined) data.title = dto.title;
    if (dto.sortOrder !== undefined) data.sortOrder = dto.sortOrder;
    if (dto.creationMode !== undefined) data.creationMode = dto.creationMode;
    if (dto.outputLanguage !== undefined) data.outputLanguage = dto.outputLanguage;
    if (dto.aspectRatio !== undefined) data.aspectRatio = dto.aspectRatio;
    if (dto.targetDuration !== undefined) data.targetDuration = dto.targetDuration;
    if (dto.visualStyle !== undefined) data.visualStyle = dto.visualStyle;
    if (dto.storyboardModelId !== undefined) data.storyboardModelId = dto.storyboardModelId;

    const updated = await this.prisma.episode.update({
      where: { id },
      data,
    });

    return updated;
  }

  async remove(id: string) {
    const episode = await this.prisma.episode.findUnique({ where: { id } });
    if (!episode) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '集不存在',
      });
    }

    await this.prisma.episode.delete({ where: { id } });

    return;
  }
}
