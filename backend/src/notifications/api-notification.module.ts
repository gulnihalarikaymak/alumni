import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiNotificationController } from './api-notification.controller';
import { NotificationModel } from './notification.model';
import { NotificationsService } from './notifications.service';

// Notifications, made from existing rows. Mounted at /api/notifications in app.routes.ts.
@Module({
  imports: [PrismaModule],
  controllers: [ApiNotificationController],
  providers: [NotificationsService, NotificationModel],
})
export class ApiNotificationModule {}
