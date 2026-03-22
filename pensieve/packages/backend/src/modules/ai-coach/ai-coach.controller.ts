import { Controller, Post, Body, Headers, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AiCoachService } from './ai-coach.service';
import { SliderTokenGuard } from '../../common/guards/slider-token.guard';
import {
  AICoachRequest,
  AICoachOptimizeRequest,
  AICoachOptimizeResponse,
  AICoachQuestion,
} from '../../types';

@Controller('ai-coach')
@UseGuards(SliderTokenGuard)
export class AiCoachController {
  constructor(private readonly aiCoachService: AiCoachService) {}

  @Post('generate-questions')
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  async generateQuestions(
    @Body() body: AICoachRequest,
    @Headers('x-trace-id') traceId: string,
  ): Promise<AICoachQuestion[]> {
    return this.aiCoachService.generateQuestions(
      body.content,
      body.perspective,
      body.platform,
      traceId || '-',
    );
  }

  @Post('optimize-prompt')
  @Throttle({ default: { ttl: 60000, limit: 30 } })
  async optimizePrompt(
    @Body() body: AICoachOptimizeRequest,
    @Headers('x-trace-id') traceId: string,
  ): Promise<AICoachOptimizeResponse> {
    const optimizedPrompt = await this.aiCoachService.optimizePrompt(
      body,
      traceId || '-',
    );
    return { optimizedPrompt };
  }
}
