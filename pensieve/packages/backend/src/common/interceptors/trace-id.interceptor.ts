import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, tap } from 'rxjs';
import { v4 as uuidv4 } from 'uuid';
import { Request, Response } from 'express';
import { winstonLogger } from '../utils/logger';

@Injectable()
export class TraceIdInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();

    const traceId = (request.headers['x-trace-id'] as string) || uuidv4();
    request.headers['x-trace-id'] = traceId;
    response.setHeader('x-trace-id', traceId);

    const start = Date.now();

    winstonLogger.info(`→ ${request.method} ${request.url}`, { traceId });

    return next.handle().pipe(
      tap({
        next: () => {
          winstonLogger.info(
            `← ${request.method} ${request.url} ${response.statusCode} ${Date.now() - start}ms`,
            { traceId },
          );
        },
        error: () => {
          winstonLogger.error(
            `← ${request.method} ${request.url} ${response.statusCode} ${Date.now() - start}ms`,
            { traceId },
          );
        },
      }),
    );
  }
}
