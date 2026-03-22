import { Module } from '@nestjs/common';
import { CodeBuilderService } from './code-builder.service';

@Module({
  providers: [CodeBuilderService],
  exports: [CodeBuilderService],
})
export class CodeBuilderModule {}
