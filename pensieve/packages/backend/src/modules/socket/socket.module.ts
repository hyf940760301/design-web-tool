import { Module } from '@nestjs/common';
import { SocketGateway } from './socket.gateway';
import { CodeBuilderModule } from '../code-builder/code-builder.module';

@Module({
  imports: [CodeBuilderModule],
  providers: [SocketGateway],
  exports: [SocketGateway],
})
export class SocketModule {}
