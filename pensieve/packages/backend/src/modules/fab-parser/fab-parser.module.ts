import { Module } from '@nestjs/common';
import { FabParserController } from './fab-parser.controller';
import { FabParserService } from './fab-parser.service';

@Module({
  controllers: [FabParserController],
  providers: [FabParserService],
  exports: [FabParserService],
})
export class FabParserModule {}
