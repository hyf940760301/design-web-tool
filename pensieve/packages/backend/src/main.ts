import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { NestExpressApplication } from '@nestjs/platform-express';
import { Request, Response } from 'express';
import { join } from 'path';
import { AppModule } from './app.module';
import { AllExceptionsFilter } from './common/filters/all-exceptions.filter';
import { TraceIdInterceptor } from './common/interceptors/trace-id.interceptor';
import { IdempotencyInterceptor } from './common/interceptors/idempotency.interceptor';
import { APP_CONFIG } from './config/app.config';
import { winstonLogger } from './common/utils/logger';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create<NestExpressApplication>(AppModule, {
    logger: APP_CONFIG.isProduction ? ['error', 'warn'] : ['log', 'error', 'warn', 'debug'],
  });

  app.enableCors({
    origin: APP_CONFIG.isProduction
      ? false
      : [...APP_CONFIG.cors.devOrigins],
    credentials: true,
  });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.useGlobalFilters(new AllExceptionsFilter());
  app.useGlobalInterceptors(
    new TraceIdInterceptor(),
    new IdempotencyInterceptor(),
  );

  app.setGlobalPrefix('api', {
    exclude: ['health'],
  });

  const expressInstance = app.getHttpAdapter().getInstance() as {
    get(path: string, handler: (req: Request, res: Response) => void): void;
  };

  expressInstance.get('/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    });
  });

  if (APP_CONFIG.isProduction) {
    const frontendPath = join(__dirname, '..', '..', 'frontend', 'dist');
    app.useStaticAssets(frontendPath);

    expressInstance.get('*', (req: Request, res: Response) => {
      if (
        req.url.startsWith('/api') ||
        req.url.startsWith('/socket.io') ||
        req.url === '/health'
      ) {
        return;
      }
      res.sendFile(join(frontendPath, 'index.html'));
    });
  }

  await app.listen(APP_CONFIG.port);

  const env = APP_CONFIG.isProduction ? 'production' : 'development';
  console.log('');
  console.log('  \x1b[35m✔ Pensieve Backend ready\x1b[0m');
  console.log('');
  console.log(`  ➜  Homepage:   \x1b[36mhttp://localhost:3000\x1b[0m`);
  console.log(`  ➜  API:        \x1b[36mhttp://localhost:${APP_CONFIG.port}/api\x1b[0m`);
  console.log(`  ➜  Health:     \x1b[36mhttp://localhost:${APP_CONFIG.port}/health\x1b[0m`);
  console.log(`  ➜  WebSocket:  \x1b[36mhttp://localhost:${APP_CONFIG.port}/socket.io\x1b[0m`);
  console.log(`  ➜  Env:        ${env}`);
  console.log('');
}

bootstrap().catch((error) => {
  winstonLogger.error('Failed to start application', { error: String(error) });
  process.exit(1);
});
