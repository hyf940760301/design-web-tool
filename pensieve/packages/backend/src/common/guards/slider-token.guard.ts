import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { APP_CONFIG } from '../../config/app.config';

interface TokenEntry {
  expiresAt: number;
}

export class TokenStore {
  private readonly tokens = new Map<string, TokenEntry>();
  private cleanupTimer: ReturnType<typeof setInterval>;

  constructor() {
    this.cleanupTimer = setInterval(() => this.cleanup(), 60 * 60 * 1000);
  }

  create(token: string, ttlMs = 24 * 60 * 60 * 1000): void {
    this.tokens.set(token, { expiresAt: Date.now() + ttlMs });
  }

  validate(token: string): boolean {
    const entry = this.tokens.get(token);
    if (!entry) return false;
    if (Date.now() > entry.expiresAt) {
      this.tokens.delete(token);
      return false;
    }
    return true;
  }

  revoke(token: string): void {
    this.tokens.delete(token);
  }

  private cleanup(): void {
    const now = Date.now();
    for (const [key, entry] of this.tokens) {
      if (now > entry.expiresAt) {
        this.tokens.delete(key);
      }
    }
  }

  destroy(): void {
    clearInterval(this.cleanupTimer);
    this.tokens.clear();
  }
}

export const tokenStore = new TokenStore();

@Injectable()
export class SliderTokenGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    // Dev mode: skip token validation to avoid 401 after backend hot-reload
    if (!APP_CONFIG.isProduction) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      headers: Record<string, string | undefined>;
    }>();
    const token = request.headers['x-slider-token'];

    if (!token || !tokenStore.validate(token)) {
      throw new UnauthorizedException('Invalid or expired token');
    }

    return true;
  }
}
