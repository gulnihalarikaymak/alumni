import { Controller, Get, Req, UnauthorizedException } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { NotificationResponse } from './notification.dto';
import { Notification, NotificationsService } from './notifications.service';

// JSON API of notifications. Path: /api/notifications, set in app.routes.ts.
// Needs a login (not in PUBLIC_API). Read only: "seen" is kept by the browser.
@ApiTags('notifications')
@Controller()
export class ApiNotificationController {
  constructor(private readonly notificationsService: NotificationsService) {}

  @Get()
  @ApiOperation({ summary: 'My notifications', description: 'newest first, at most 20' })
  @ApiOkResponse({ type: [NotificationResponse] })
  list(@Req() req: Request): Promise<Notification[]> {
    if (!req.user) throw new UnauthorizedException('Log in to see your notifications');
    return this.notificationsService.list(req.user);
  }
}
