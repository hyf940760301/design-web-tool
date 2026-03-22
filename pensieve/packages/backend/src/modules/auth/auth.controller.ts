import { Controller, Post, Body, Headers } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { AuthService } from './auth.service';
import { SliderVerifyRequest, SliderVerifyResponse } from '../../types';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('verify-slider')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  verifySlider(
    @Body() body: SliderVerifyRequest,
    @Headers('x-trace-id') traceId: string,
  ): SliderVerifyResponse {
    return this.authService.verifySlider(body, traceId || '-');
  }
}
