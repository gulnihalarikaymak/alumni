import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TurnstileService } from './turnstile.service';

// GET /api/turnstile: the public site key the browser needs to show the widget
// (path set in app.routes.ts). The secret key never leaves the server.
@ApiTags('turnstile')
@Controller()
export class ApiTurnstileController {
  constructor(private readonly turnstile: TurnstileService) {}

  @Get()
  @ApiOperation({ summary: 'Turnstile site key', description: 'siteKey is null when the check is turned off' })
  @ApiOkResponse({ description: '{ siteKey }' })
  config(): { siteKey: string | null } {
    return { siteKey: this.turnstile.siteKey };
  }
}
