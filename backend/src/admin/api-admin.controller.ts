import { Body, Controller, Get, HttpCode, Post, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiForbiddenResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
  ApiUnauthorizedResponse,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { ErrorResponse } from '../users/user.dto';
import { AdminModel, AdminSummary } from './admin.model';
import { AdminService, MailTestResult } from './admin.service';

// JSON API for the admin panel (/admin). Path: /api/admin, set in app.routes.ts.
// No role check here: AuthMiddleware lets only ADMIN users reach /api/admin
// (auth/access-rules.ts). The panel changes users through the /api/users routes.
@ApiTags('admin')
@Controller()
export class ApiAdminController {
  constructor(
    private readonly adminModel: AdminModel,
    private readonly adminService: AdminService,
  ) {}

  @Get('summary')
  @ApiOperation({ summary: 'Counts for the admin panel', description: 'ADMIN only' })
  @ApiOkResponse({ description: 'users per status and role (and both), the totals, and stats: announcements per month, upcoming events with their registrations, open job postings, applications per status' })
  @ApiUnauthorizedResponse({ type: ErrorResponse, description: 'not logged in' })
  @ApiForbiddenResponse({ type: ErrorResponse, description: 'logged in, but not an ADMIN' })
  summary(): Promise<AdminSummary> {
    return this.adminModel.summary();
  }

  // 200 in both cases: the test ran, and "sent" says whether Mailtrap accepted it.
  @Post('mail-test')
  @HttpCode(200)
  @ApiOperation({ summary: 'Send a test e-mail through Mailtrap', description: 'ADMIN only. Without "to" it goes to your own address.' })
  @ApiBody({ schema: { type: 'object', properties: { to: { type: 'string', example: 'test.student@example.com' } } } })
  @ApiOkResponse({ description: '{ sent, to, message }: sent is false when mailing is off or Mailtrap refused the e-mail' })
  @ApiBadRequestResponse({ type: ErrorResponse, description: 'to is not a valid e-mail address, or an unknown field' })
  @ApiUnauthorizedResponse({ type: ErrorResponse, description: 'not logged in' })
  @ApiForbiddenResponse({ type: ErrorResponse, description: 'logged in, but not an ADMIN' })
  mailTest(@Body() body: unknown, @Req() req: Request): Promise<MailTestResult> {
    return this.adminService.sendTestMail(body, req.user!); // req.user: set by AuthMiddleware
  }
}
