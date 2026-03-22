import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable, of, tap } from 'rxjs';
import { Request } from 'express';

interface CachedResponse {
  data: unknown;
  expiresAt: number;
}

const TTL_MS = 10 * 60 * 1000;
const CLEANUP_INTERVAL_MS = 5 * 60 * 1000;

const responseCache = new Map<string, CachedResponse>();

setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of responseCache) {
    if (now > entry.expiresAt) {
      responseCache.delete(key);
    }
  }
}, CLEANUP_INTERVAL_MS);

@Injectable()
export class IdempotencyInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const requestId = request.headers['x-request-id'] as string | undefined;

    if (!requestId) {
      return next.handle();
    }

    const cached = responseCache.get(requestId);
    if (cached && Date.now() < cached.expiresAt) {
      return of(cached.data);
    }

    return next.handle().pipe(
      tap((data) => {
        responseCache.set(requestId, {
          data,
          expiresAt: Date.now() + TTL_MS,
        });
      }),
    );
  }
}
