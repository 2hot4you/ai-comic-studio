import { Injectable, NotFoundException, BadRequestException, Logger, OnModuleDestroy } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { Queue } from 'bullmq';
import { QueryTaskDto } from './dto/query-task.dto';
import { TaskStatus } from './task.constants';

@Injectable()
export class TaskService implements OnModuleDestroy {
  private readonly logger = new Logger(TaskService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly queue: Queue,
  ) {}

  async onModuleDestroy() {
    await this.queue.close();
  }

  /**
   * 创建任务（写 DB + 入 BullMQ 队列）
   */
  async createTask(params: {
    type: string;
    inputParams: Record<string, any>;
    createdBy: string;
    projectId?: string;
    episodeId?: string;
    targetId?: string;
    targetType?: string;
    aiModelId?: string;
    priority?: number;
  }) {
    const task = await this.prisma.task.create({
      data: {
        type: params.type,
        status: TaskStatus.QUEUED,
        priority: params.priority ?? 0,
        inputParams: params.inputParams,
        createdBy: params.createdBy,
        projectId: params.projectId,
        episodeId: params.episodeId,
        targetId: params.targetId,
        targetType: params.targetType,
        aiModelId: params.aiModelId,
      },
    });

    // 入 BullMQ 队列
    await this.queue.add(task.type, { taskId: task.id }, {
      jobId: task.id,
      priority: params.priority ?? 0,
    });

    this.logger.log(`Task created: ${task.id} (${task.type})`);
    return task;
  }

  /**
   * 任务列表（分页、筛选）
   */
  async findAll(query: QueryTaskDto, userId: string) {
    const { page = 1, pageSize = 20, sort = 'createdAt', order = 'desc', status, type, projectId } = query;

    const where: Record<string, unknown> = { createdBy: userId };
    if (status) where.status = status;
    if (type) where.type = type;
    if (projectId) where.projectId = projectId;

    const [items, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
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
   * 任务详情
   */
  async findOne(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '任务不存在' });
    }
    if (task.createdBy !== userId) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '任务不存在' });
    }
    return task;
  }

  /**
   * 取消任务
   */
  async cancel(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '任务不存在' });
    }
    if (task.createdBy !== userId) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '任务不存在' });
    }
    if (task.status !== TaskStatus.QUEUED && task.status !== TaskStatus.RUNNING) {
      throw new BadRequestException({ code: 'BAD_REQUEST', message: '当前状态无法取消' });
    }

    // 尝试从 BullMQ 移除
    try {
      const job = await this.queue.getJob(id);
      if (job) {
        await job.remove();
      }
    } catch (err) {
      this.logger.warn(`Failed to remove job ${id} from queue: ${err}`);
    }

    const updated = await this.prisma.task.update({
      where: { id },
      data: { status: TaskStatus.CANCELLED },
    });

    this.logger.log(`Task cancelled: ${id}`);
    return updated;
  }

  /**
   * 重试任务（创建新任务记录，重新入队）
   */
  async retry(id: string, userId: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });
    if (!task) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '任务不存在' });
    }
    if (task.createdBy !== userId) {
      throw new NotFoundException({ code: 'NOT_FOUND', message: '任务不存在' });
    }
    if (task.status !== TaskStatus.FAILED && task.status !== TaskStatus.CANCELLED) {
      throw new BadRequestException({ code: 'BAD_REQUEST', message: '只有失败或已取消的任务可以重试' });
    }

    // 创建新任务
    return this.createTask({
      type: task.type,
      inputParams: task.inputParams as Record<string, any>,
      createdBy: userId,
      projectId: task.projectId ?? undefined,
      episodeId: task.episodeId ?? undefined,
      targetId: task.targetId ?? undefined,
      targetType: task.targetType ?? undefined,
      aiModelId: task.aiModelId ?? undefined,
      priority: task.priority,
    });
  }

  /**
   * 任务统计
   */
  async stats(userId: string) {
    const counts = await this.prisma.task.groupBy({
      by: ['status'],
      where: { createdBy: userId },
      _count: { status: true },
    });

    const result: Record<string, number> = {
      queued: 0,
      running: 0,
      completed: 0,
      failed: 0,
      cancelled: 0,
    };

    for (const item of counts) {
      result[item.status] = item._count.status;
    }

    return result;
  }

  /**
   * 更新任务进度（供 processor 调用）
   */
  async updateProgress(id: string, progress: number) {
    return this.prisma.task.update({
      where: { id },
      data: { progress },
    });
  }

  /**
   * 标记任务开始
   */
  async markRunning(id: string) {
    return this.prisma.task.update({
      where: { id },
      data: {
        status: TaskStatus.RUNNING,
        startedAt: new Date(),
      },
    });
  }

  /**
   * 标记任务完成
   */
  async markCompleted(id: string, outputResult: Record<string, any>) {
    return this.prisma.task.update({
      where: { id },
      data: {
        status: TaskStatus.COMPLETED,
        progress: 100,
        outputResult,
        completedAt: new Date(),
      },
    });
  }

  /**
   * 标记任务失败
   */
  async markFailed(id: string, errorMessage: string) {
    return this.prisma.task.update({
      where: { id },
      data: {
        status: TaskStatus.FAILED,
        errorMessage,
        completedAt: new Date(),
      },
    });
  }
}
