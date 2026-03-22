import { Module } from '@nestjs/common';
import { AiGeneratorGateway } from './ai-generator.gateway';
import { AiGeneratorService } from './ai-generator.service';

@Module({
  providers: [AiGeneratorGateway, AiGeneratorService],
  exports: [AiGeneratorService],
})
export class AiGeneratorModule {}
