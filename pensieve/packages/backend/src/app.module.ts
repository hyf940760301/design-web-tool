import { Module } from '@nestjs/common';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { AuthModule } from './modules/auth/auth.module';
import { FabParserModule } from './modules/fab-parser/fab-parser.module';
import { AiCoachModule } from './modules/ai-coach/ai-coach.module';
import { AiGeneratorModule } from './modules/ai-generator/ai-generator.module';
import { CodeBuilderModule } from './modules/code-builder/code-builder.module';
import { SocketModule } from './modules/socket/socket.module';

@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        name: 'default',
        ttl: 60000,
        limit: 60,
      },
    ]),
    AuthModule,
    FabParserModule,
    AiCoachModule,
    AiGeneratorModule,
    CodeBuilderModule,
    SocketModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
