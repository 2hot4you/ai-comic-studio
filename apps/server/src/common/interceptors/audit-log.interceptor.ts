import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { AuditLogService } from '../../modules/audit-log/audit-log.service';
import { Reflector } from '@nestjs/core';

export const AUDIT_LOG_KEY = 'audit_log';

/**
 * 审计日志元数据接口
 */
export interface AuditLogMeta {
  module: string;
  action: string;
  targetType?: string;
}

/**
 * 装饰器：标记需要审计日志的方法
 */
import { SetMetadata } from '@nestjs/common';
export const AuditLog = (meta: AuditLogMeta) => SetMetadata(AUDIT_LOG_KEY, meta);

/**
 * 审计日志拦截器
 * 只对标记了 @AuditLog() 的方法生效
 */
@Injectable()
export class AuditLogInterceptor implements NestInterceptor {
  constructor(
    private readonly auditLogService: AuditLogService,
    private readonly reflector: Reflector,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    const meta = this.reflector.get<AuditLogMeta>(
      AUDIT_LOG_KEY,
      context.getHandler(),
    );

    // 没有 @AuditLog 装饰的方法直接放行
    if (!meta) {
      return next.handle();
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;
    const targetId = request.params?.id;

    return next.handle().pipe(
      tap(() => {
        // fire-and-forget，不 await
        this.auditLogService.log({
          userId: user?.id,
          username: user?.username,
          module: meta.module,
          action: meta.action,
          targetType: meta.targetType,
          targetId: targetId,
          detail: {
            method: request.method,
            path: request.path,
            body: request.body,
            params: request.params,
          },
          ipAddress: request.ip,
          userAgent: request.headers?.['user-agent'],
        });
      }),
    );
  }
}
