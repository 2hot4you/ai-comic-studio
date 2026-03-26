import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { PaginationDto } from '../../common/dto/pagination.dto';

@Injectable()
export class ProjectService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(query: PaginationDto, userId: string, userRole: string) {
    const { page = 1, pageSize = 20, sort = 'updatedAt', order = 'desc', search } = query;
    const skip = (page - 1) * pageSize;

    const where: Record<string, unknown> = {};

    // 搜索
    if (search) {
      where.name = { contains: search, mode: 'insensitive' };
    }

    // Admin 可查看全部项目，Member 只能看到自己参与的项目
    if (userRole !== 'admin') {
      where.members = {
        some: { userId },
      };
    }

    // 处理排序字段映射
    const sortField = sort === 'createdAt' ? 'createdAt' : sort === 'name' ? 'name' : 'updatedAt';

    const [items, total] = await Promise.all([
      this.prisma.project.findMany({
        where,
        include: {
          _count: {
            select: {
              seasons: true,
            },
          },
        },
        orderBy: { [sortField]: order },
        skip,
        take: pageSize,
      }),
      this.prisma.project.count({ where }),
    ]);

    return { data: items, total, page, pageSize };
  }

  async findOne(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    if (!project) {
      throw new NotFoundException({
        code: 'PROJECT_NOT_FOUND',
        message: '项目不存在',
      });
    }

    return project;
  }

  async create(dto: CreateProjectDto, userId: string) {
    const project = await this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description,
        createdBy: userId,
        members: {
          create: {
            userId,
            role: 'creator',
          },
        },
      },
      include: {
        members: {
          include: {
            user: {
              select: {
                id: true,
                username: true,
                displayName: true,
                avatarUrl: true,
              },
            },
          },
        },
      },
    });

    return project;
  }

  async update(id: string, dto: UpdateProjectDto, userId: string, userRole: string) {
    const project = await this.findOne(id);

    // 权限检查：Admin 可编辑全部，否则需要是 creator 或 editor
    if (userRole !== 'admin') {
      const membership = project.members.find((m) => m.userId === userId);
      if (!membership || membership.role === 'viewer') {
        throw new ForbiddenException({
          code: 'PROJECT_ACCESS_DENIED',
          message: '无权编辑此项目',
        });
      }
    }

    const data: Record<string, unknown> = {};
    if (dto.name !== undefined) data.name = dto.name;
    if (dto.description !== undefined) data.description = dto.description;
    if (dto.coverUrl !== undefined) data.coverUrl = dto.coverUrl;

    const updated = await this.prisma.project.update({
      where: { id },
      data,
    });

    return updated;
  }

  async remove(id: string, userId: string, userRole: string) {
    const project = await this.findOne(id);

    // 权限检查：Admin 或项目创建者可删除
    if (userRole !== 'admin') {
      const membership = project.members.find((m) => m.userId === userId);
      if (!membership || membership.role !== 'creator') {
        throw new ForbiddenException({
          code: 'PROJECT_ACCESS_DENIED',
          message: '无权删除此项目',
        });
      }
    }

    await this.prisma.project.delete({ where: { id } });

    return;
  }

  async getDashboardStats(userId: string, userRole: string) {
    const where: Record<string, unknown> = {};
    if (userRole !== 'admin') {
      where.members = { some: { userId } };
    }

    const now = new Date();
    const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

    const activeWhere: Record<string, unknown> = {
      ...where,
      updatedAt: { gte: sevenDaysAgo },
    };

    const [totalProjects, activeProjects, totalCharacters, totalScenes, totalProps] =
      await Promise.all([
        this.prisma.project.count({ where }),
        this.prisma.project.count({ where: activeWhere }),
        this.prisma.asset.count({ where: { type: 'character' } }),
        this.prisma.asset.count({ where: { type: 'scene' } }),
        this.prisma.asset.count({ where: { type: 'prop' } }),
      ]);

    return {
      totalProjects,
      activeProjects,
      totalCharacters,
      totalScenes,
      totalProps,
    };
  }

  async getStats(id: string) {
    const project = await this.prisma.project.findUnique({
      where: { id },
    });

    if (!project) {
      throw new NotFoundException({
        code: 'PROJECT_NOT_FOUND',
        message: '项目不存在',
      });
    }

    const [seasonCount, episodeCount, characterCount, sceneCount, propCount] =
      await Promise.all([
        this.prisma.season.count({ where: { projectId: id } }),
        this.prisma.episode.count({
          where: { season: { projectId: id } },
        }),
        this.prisma.asset.count({ where: { projectId: id, type: 'character' } }),
        this.prisma.asset.count({ where: { projectId: id, type: 'scene' } }),
        this.prisma.asset.count({ where: { projectId: id, type: 'prop' } }),
      ]);

    return {
      projectId: id,
      seasonCount,
      episodeCount,
      characterCount,
      sceneCount,
      propCount,
    };
  }
}
