import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { TaskService } from '../task/task.service';
import { QueryTaskCenterDto } from './dto/query-task-center.dto';
import { TaskStatus } from '../task/task.constants';

@Injectable()
export class TaskCenterService {
  private readonly logger = new Logger(TaskCenterService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly taskService: TaskService,
  ) {}

  /**
   * 全局任务列表（不限项目，管理员视角）
   */
  async findAll(query: QueryTaskCenterDto) {
    const {
      page = 1,
      pageSize = 20,
      sort = 'createdAt',
      order = 'desc',
      status,
      type,
      projectId,
      createdBy,
      search,
    } = query;

    const where: Record<string, unknown> = {};
    if (status) where.status = status;
    if (type) where.type = type;
    if (projectId) where.projectId = projectId;
    if (createdBy) where.createdBy = createdBy;

    // 搜索（搜任务类型、错误信息）
    if (search) {
      where.OR = [
        { type: { contains: search, mode: 'insensitive' } },
        { errorMessage: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              username: true,
              displayName: true,
            },
          },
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
      this.prisma.task.count({ where }),
    ]);

    return {
      items,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  /**
   * 全局任务统计
   */
  async stats() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [statusCounts, todayCompleted, todayCreated] = await Promise.all([
      // 各状态数量
      this.prisma.task.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      // 今日完成数
      this.prisma.task.count({
        where: {
          status: TaskStatus.COMPLETED,
          completedAt: { gte: todayStart },
        },
      }),
      // 今日创建数
      this.prisma.task.count({
        where: {
          createdAt: { gte: todayStart },
        },
      }),
    ]);

    const byStatus: Record<string, number> = {
      queued: 0,
      running: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
    };

    let totalCount = 0;
    for (const item of statusCounts) {
      byStatus[item.status] = item._count.status;
      totalCount += item._count.status;
    }

    return {
      total: totalCount,
      byStatus,
      todayCompleted,
      todayCreated,
    };
  }

  /**
   * 取消任务（管理员可取消任意任务）
   */
  async cancel(id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '任务不存在',
      });
    }
    if (task.status !== TaskStatus.QUEUED && task.status !== TaskStatus.RUNNING) {
      throw new BadRequestException({
        code: 'BAD_REQUEST',
        message: '当前状态无法取消',
      });
    }

    // 复用 TaskService 的取消逻辑（bypass 用户权限）
    const updated = await this.prisma.task.update({
      where: { id },
      data: { status: TaskStatus.CANCELLED },
    });

    this.logger.log(`Task cancelled by admin: ${id}`);
    return updated;
  }

  /**
   * 重试任务（管理员可重试任意任务）
   */
  async retry(id: string, _adminUserId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException({
        code: 'NOT_FOUND',
        message: '任务不存在',
      });
    }
    if (task.status !== TaskStatus.FAILED && task.status !== TaskStatus.CANCELLED) {
      throw new BadRequestException({
        code: 'BAD_REQUEST',
        message: '只有失败或已取消的任务可以重试',
      });
    }

    // 使用原任务创建者作为 createdBy，保留来源
    return this.taskService.createTask({
      type: task.type,
      inputParams: task.inputParams as Record<string, any>,
      createdBy: task.createdBy,
      projectId: task.projectId ?? undefined,
      episodeId: task.episodeId ?? undefined,
      targetId: task.targetId ?? undefined,
      targetType: task.targetType ?? undefined,
      aiModelId: task.aiModelId ?? undefined,
      priority: task.priority,
    });
  }
}
