import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import type { Response } from 'express';

export interface ApiResponse<T> {
  code: string;
  data: T;
  message: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, ApiResponse<T> | void> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<ApiResponse<T> | void> {
    return next.handle().pipe(
      map((data) => {
        const response = context.switchToHttp().getResponse<Response>();
        
        // 204 No Content 不需要包装
        if (response.statusCode === 204) {
          return;
        }

        return {
          code: 'OK',
          message: 'success',
          data: data ?? null,
        };
      }),
    );
  }
}
