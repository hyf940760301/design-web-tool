import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
  OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { tokenStore } from '../../common/guards/slider-token.guard';
import { CodeBuilderService } from '../code-builder/code-builder.service';
import { ExportRequest } from '../../types';
import { winstonLogger } from '../../common/utils/logger';
import { APP_CONFIG } from '../../config/app.config';

@WebSocketGateway({
  cors: {
    origin: APP_CONFIG.isProduction
      ? false
      : APP_CONFIG.cors.devOrigins,
  },
  pingInterval: APP_CONFIG.websocket.heartbeatInterval,
  pingTimeout: APP_CONFIG.websocket.heartbeatTimeout,
})
export class SocketGateway
  implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect
{
  @WebSocketServer()
  server!: Server;

  private readonly connectedClients = new Map<string, { connectedAt: number }>();

  constructor(private readonly codeBuilderService: CodeBuilderService) {}

  afterInit(): void {
    winstonLogger.info('WebSocket gateway initialized');
  }

  handleConnection(client: Socket): void {
    const token = client.handshake.auth?.token as string | undefined;

    if (!token || !tokenStore.validate(token)) {
      winstonLogger.warn(`WS connection rejected: invalid token`);
      client.emit('error', { message: 'Invalid or expired token' });
      client.disconnect(true);
      return;
    }

    this.connectedClients.set(client.id, { connectedAt: Date.now() });
    winstonLogger.info(
      `WS client connected: ${client.id} (total: ${this.connectedClients.size})`,
    );
  }

  handleDisconnect(client: Socket): void {
    this.connectedClients.delete(client.id);
    winstonLogger.info(
      `WS client disconnected: ${client.id} (total: ${this.connectedClients.size})`,
    );
  }

  @SubscribeMessage('heartbeat')
  handleHeartbeat(
    @ConnectedSocket() client: Socket,
  ): { event: string; data: { timestamp: number } } {
    return {
      event: 'heartbeat',
      data: { timestamp: Date.now() },
    };
  }

  @SubscribeMessage('export:start')
  async handleExportStart(
    @MessageBody() data: ExportRequest,
    @ConnectedSocket() client: Socket,
  ): Promise<void> {
    const traceId = `ws-export-${client.id}-${data.taskId}`;

    try {
      winstonLogger.info(`Code export started: ${data.taskId}`, { traceId });

      const timeoutPromise = new Promise<never>((_, reject) => {
        setTimeout(
          () => reject(new Error('Export timeout')),
          APP_CONFIG.timeouts.codeExport,
        );
      });

      const exportPromise = this.codeBuilderService.buildExport(
        data,
        (step, progress) => {
          client.emit('export:progress', {
            taskId: data.taskId,
            step,
            progress,
          });
        },
        traceId,
      );

      const result = await Promise.race([exportPromise, timeoutPromise]);

      client.emit('export:complete', {
        taskId: data.taskId,
        zipBuffer: result.zipBuffer,
        fileName: result.fileName,
      });
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unknown error';
      winstonLogger.error(`Code export failed: ${message}`, { traceId });

      client.emit('export:error', {
        taskId: data.taskId,
        error:
          message === 'Export timeout'
            ? 'Export timed out after 60 seconds'
            : 'Code export failed. Please try again.',
      });
    }
  }
}
