import { Module } from '@nestjs/common';
import { ApiTurnstileController } from './api-turnstile.controller';
import { TurnstileModule } from './turnstile.module';

// GET /api/turnstile (the site key). Mounted in app.routes.ts.
@Module({
  imports: [TurnstileModule],
  controllers: [ApiTurnstileController],
})
export class ApiTurnstileModule {}
