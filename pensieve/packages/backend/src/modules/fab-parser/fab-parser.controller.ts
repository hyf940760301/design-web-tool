import {
  Controller,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Headers,
  UseGuards,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { Throttle } from '@nestjs/throttler';
import { FabParserService } from './fab-parser.service';
import { SliderTokenGuard } from '../../common/guards/slider-token.guard';
import { FABLibrary } from '../../types';

@Controller('fab')
@UseGuards(SliderTokenGuard)
export class FabParserController {
  constructor(private readonly fabParserService: FabParserService) {}

  @Post('parse')
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 10 * 1024 * 1024 },
      fileFilter: (
        _req: unknown,
        file: { originalname: string },
        cb: (error: Error | null, accept: boolean) => void,
      ) => {
        if (!file.originalname.endsWith('.xlsx')) {
          cb(new BadRequestException('Only .xlsx files are supported'), false);
          return;
        }
        cb(null, true);
      },
    }),
  )
  parseFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Headers('x-trace-id') traceId: string,
  ): FABLibrary {
    if (!file || !file.buffer) {
      throw new BadRequestException('No file uploaded');
    }

    try {
      return this.fabParserService.parse(file.buffer, file.originalname, traceId || '-');
    } finally {
      if (file.buffer) {
        file.buffer.fill(0);
      }
    }
  }
}
