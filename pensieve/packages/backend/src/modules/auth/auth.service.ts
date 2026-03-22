import { Injectable, BadRequestException } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';
import { tokenStore } from '../../common/guards/slider-token.guard';
import { APP_CONFIG } from '../../config/app.config';
import { SliderVerifyRequest, SliderVerifyResponse } from '../../types';
import { winstonLogger } from '../../common/utils/logger';

@Injectable()
export class AuthService {
  verifySlider(data: SliderVerifyRequest, traceId: string): SliderVerifyResponse {
    try {
      this.validateSliderData(data);

      const token = uuidv4();
      tokenStore.create(token, APP_CONFIG.token.ttl);

      winstonLogger.info('Slider verification passed, token issued', { traceId });

      return {
        token,
        expiresIn: APP_CONFIG.token.ttl,
      };
    } catch (error) {
      if (error instanceof BadRequestException) throw error;
      winstonLogger.error('Slider verification failed', { traceId });
      throw new BadRequestException('Slider verification failed');
    }
  }

  private validateSliderData(data: SliderVerifyRequest): void {
    if (data.duration < 500) {
      throw new BadRequestException('Verification too fast, likely bot');
    }

    if (data.duration > 30000) {
      throw new BadRequestException('Verification timeout');
    }

    if (data.distance < 100 || data.distance > 600) {
      throw new BadRequestException('Invalid slider distance');
    }

    const now = Date.now();
    if (Math.abs(now - data.timestamp) > 60000) {
      throw new BadRequestException('Request expired');
    }
  }
}
