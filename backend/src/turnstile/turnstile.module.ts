import { Module } from '@nestjs/common';
import { TurnstileGuard } from './turnstile.guard';
import { TurnstileService } from './turnstile.service';

// The bot check (an outside service, week 10): the service and its guard.
// Registration and password reset import it and put TurnstileGuard on their forms' routes.
@Module({
  providers: [TurnstileService, TurnstileGuard],
  exports: [TurnstileService, TurnstileGuard],
})
export class TurnstileModule {}
