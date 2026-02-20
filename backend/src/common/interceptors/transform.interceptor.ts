import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import {
  ApiResponse,
  PaginationMeta,
} from '../interfaces/api-response.interface';
import { Response } from 'express';

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const ctx = context.switchToHttp();
    const response = ctx.getResponse<Response>();
    const statusCode = response.statusCode;

    return next.handle().pipe(
      map((data: unknown) => {
        // หาก Controller คืนค่าเป็น object ที่มีระบุ data, message หรือ meta แยกไว้แล้ว ให้ดึงมาใช้
        const isStandardObject =
          typeof data === 'object' &&
          data !== null &&
          ('data' in data || 'meta' in data);
        const standardData = isStandardObject
          ? (data as Record<string, unknown>)
          : null;

        const responseData =
          standardData && standardData['data'] !== undefined
            ? (standardData['data'] as T)
            : (data as T);
        const message =
          standardData && typeof standardData['message'] === 'string'
            ? standardData['message']
            : 'Operation successful';
        const meta =
          standardData && standardData['meta']
            ? (standardData['meta'] as PaginationMeta)
            : undefined;

        return {
          success: true,
          statusCode,
          message,
          data: responseData ?? (null as unknown as T),
          ...(meta && { meta }),
        };
      }),
    );
  }
}
