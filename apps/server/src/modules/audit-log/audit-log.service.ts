import { Injectable, Logger } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { QueryAuditLogDto } from './dto/query-audit-log.dto';

export interface CreateAuditLogParams {
  userId?: string;
  username?: string;
  module: string;
  action: string;
  targetType?: string;
  targetId?: string;
  detail?: Record<string, unknown>;
  ipAddress?: string;
  userAgent?: string;
}

@Injectable()
export class AuditLogService {
  private readonly logger = new Logger(AuditLogService.name);

  constructor(private readonly prisma: PrismaService) {}

  /**
   * 记录审计日志（fire-and-forget，不影响业务主流程）
   */
  async log(params: CreateAuditLogParams): Promise<void> {
    try {
      await this.prisma.auditLog.create({
        data: {
          userId: params.userId,
          username: params.username,
          module: params.module,
          action: params.action,
          targetType: params.targetType,
          targetId: params.targetId,
          detail: params.detail ? JSON.parse(JSON.stringify(params.detail)) : undefined,
          ipAddress: params.ipAddress,
          userAgent: params.userAgent,
        },
      });
    } catch (err) {
      // 日志记录失败不应影响业务流程
      this.logger.error(`Failed to write audit log: ${err}`);
    }
  }

  /**
   * 查询审计日志列表（分页、筛选）
   */
  async findAll(query: QueryAuditLogDto) {
    const {
      page = 1,
      pageSize = 20,
      sort = 'createdAt',
      order = 'desc',
      userId,
      module,
      action,
      startDate,
      endDate,
      search,
    } = query;

    const where: Record<string, unknown> = {};

    if (userId) where.userId = userId;
    if (module) where.module = module;
    if (action) where.action = action;

    // 时间范围
    if (startDate || endDate) {
      const createdAt: Record<string, unknown> = {};
      if (startDate) createdAt.gte = new Date(startDate);
      if (endDate) createdAt.lte = new Date(endDate);
      where.createdAt = createdAt;
    }

    // 关键词搜索（搜用户名和操作）
    if (search) {
      where.OR = [
        { username: { contains: search, mode: 'insensitive' } },
        { action: { contains: search, mode: 'insensitive' } },
        { module: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [items, total] = await Promise.all([
      this.prisma.auditLog.findMany({
        where,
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
        orderBy: { [sort]: order },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      this.prisma.auditLog.count({ where }),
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
   * 导出审计日志为 CSV
   */
  async exportCsv(query: QueryAuditLogDto): Promise<string> {
    // 导出时不分页，取所有匹配记录（限制上限 10000 条）
    const exportQuery = { ...query, page: 1, pageSize: 10000 };
    const { items } = await this.findAll(exportQuery);

    const header = '时间,用户,模块,操作,详情,IP地址';
    const rows = items.map((item: any) => {
      const time = new Date(item.createdAt).toLocaleString('zh-CN');
      const username = item.username || item.user?.username || '';
      const detail = item.detail ? JSON.stringify(item.detail).replace(/"/g, '""') : '';
      return `"${time}","${username}","${item.module}","${item.action}","${detail}","${item.ipAddress || ''}"`;
    });

    return '\uFEFF' + [header, ...rows].join('\n');
  }
}
