import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { winstonLogger } from '../utils/logger';

interface ErrorResponseBody {
  statusCode: number;
  message: string;
  error: string;
  traceId: string;
  timestamp: string;
}

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const traceId =
      (request.headers['x-trace-id'] as string) || '-';

    let statusCode = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Internal server error';
    let errorName = 'InternalServerError';

    if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const exceptionResponse = exception.getResponse();
      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (
        typeof exceptionResponse === 'object' &&
        exceptionResponse !== null
      ) {
        const resp = exceptionResponse as Record<string, unknown>;
        message =
          (resp.message as string) ||
          (Array.isArray(resp.message)
            ? (resp.message as string[]).join(', ')
            : message);
      }
      errorName = exception.name;
    } else if (exception instanceof Error) {
      message = exception.message;
      errorName = exception.name;
    }

    winstonLogger.error(`${request.method} ${request.url} - ${statusCode}`, {
      traceId,
      statusCode,
      errorName,
      path: request.url,
    });

    const body: ErrorResponseBody = {
      statusCode,
      message,
      error: errorName,
      traceId,
      timestamp: new Date().toISOString(),
    };

    response.status(statusCode).json(body);
  }
}
