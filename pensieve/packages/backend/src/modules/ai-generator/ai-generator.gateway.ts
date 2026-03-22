import {
  WebSocketGateway,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Socket } from 'socket.io';
import { AiGeneratorService } from './ai-generator.service';
import { tokenStore } from '../../common/guards/slider-token.guard';
import { ModuleGenerateRequest } from '../../types';
import { winstonLogger } from '../../common/utils/logger';
import { APP_CONFIG } from '../../config/app.config';

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

@WebSocketGateway({
  namespace: '/ai-generator',
  cors: {
    origin: APP_CONFIG.isProduction
      ? false
      : APP_CONFIG.cors.devOrigins,
  },
})
export class AiGeneratorGateway
  implements OnGatewayConnection, OnGatewayDisconnect
{
  private readonly rateLimitMap = new Map<string, RateLimitEntry>();

  constructor(private readonly aiGeneratorService: AiGeneratorService) {}

  handleConnection(client: Socket): void {
    const token = client.handshake.auth?.token as string | undefined;
    if (!token || !tokenStore.validate(token)) {
      winstonLogger.warn(`AI Generator WS connection rejected: invalid token`);
      client.emit('error', { message: 'Invalid or expired token' });
      client.disconnect(true);
      return;
    }
    winstonLogger.info(`AI Generator WS client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket): void {
    winstonLogger.info(`AI Generator WS client disconnected: ${client.id}`);
  }

  @SubscribeMessage('module:generate')
  async handleGenerate(
    @MessageBody() data: ModuleGenerateRequest,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const traceId = `ws-${client.id}-${data.taskId}`;

    if (!this.checkRateLimit(client.id)) {
      client.emit('module:error', {
        taskId: data.taskId,
        error: 'Rate limit exceeded. Please try again later.',
        code: 'RATE_LIMIT',
      });
      return;
    }

    try {
      winstonLogger.info(`Module generation started: ${data.taskId}`, { traceId });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error('Generation timeout')),
          APP_CONFIG.timeouts.aiGenerate,
        );
      });

      const generatePromise = this.aiGeneratorService.generate(
        data,
        (progress) => {
          client.emit('module:progress', progress);
        },
        traceId,
      );

      const result = await Promise.race([generatePromise, timeoutPromise]);

      client.emit('module:complete', {
        taskId: data.taskId,
        code: result.code,
        metadata: {
          platform: data.platform,
          generatedAt: new Date().toISOString(),
          tokensUsed: result.tokensUsed,
        },
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      winstonLogger.error(`Module generation failed: ${message}`, { traceId });

      client.emit('module:error', {
        taskId: data.taskId,
        error: message === 'Generation timeout'
          ? 'Generation timed out after 120 seconds'
          : 'Module generation failed. Please try again.',
        code: message === 'Generation timeout' ? 'TIMEOUT' : 'GENERATION_ERROR',
      });
    }
  }

  @SubscribeMessage('module:cancel')
  handleCancel(
    @MessageBody() data: { taskId: string },
    @ConnectedSocket() client: Socket,
  ): void {
    const cancelled = this.aiGeneratorService.cancelTask(data.taskId);
    winstonLogger.info(
      `Task cancel request: ${data.taskId}, success: ${cancelled}`,
    );
    client.emit('module:cancelled', { taskId: data.taskId, cancelled });
  }

  private checkRateLimit(clientId: string): boolean {
    const now = Date.now();
    const entry = this.rateLimitMap.get(clientId);

    if (!entry || now > entry.resetAt) {
      this.rateLimitMap.set(clientId, {
        count: 1,
        resetAt: now + APP_CONFIG.throttle.aiGenerate.ttl,
      });
      return true;
    }

    if (entry.count >= APP_CONFIG.throttle.aiGenerate.limit) {
      return false;
    }

    entry.count++;
    return true;
  }
}
