import { BadRequestException, CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import type { Request } from 'express';
import { TurnstileService } from './turnstile.service';

// The header the browser sends the widget's token in. A header, not a body field,
// so the forms' JSON stays the same as before (and as in Postman).
export const TURNSTILE_HEADER = 'X-Turnstile-Token';
export const TURNSTILE_FAILED = 'Complete the check that you are not a robot, then try again.';

// A NestJS guard: it runs after the middleware and before the controller, and
// decides whether the request may go on. Put it on a route with
// @UseGuards(TurnstileGuard). No passed check → 400, and the service never runs.
@Injectable()
export class TurnstileGuard implements CanActivate {
  constructor(private readonly turnstile: TurnstileService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const req = context.switchToHttp().getRequest<Request>();
    const result = await this.turnstile.verify(req.header(TURNSTILE_HEADER)?.trim());
    if (result === 'failed') throw new BadRequestException([TURNSTILE_FAILED]);
    return true; // passed, unchecked (Cloudflare down) or off
  }
}
