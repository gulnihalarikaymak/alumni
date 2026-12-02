import { Module } from '@nestjs/common';
import { MailModule } from '../mail/mail.module';
import { PrismaModule } from '../prisma/prisma.module';
import { AdminModel } from './admin.model';
import { AdminService } from './admin.service';
import { ApiAdminController } from './api-admin.controller';

// The admin panel's data and the mail test. Mounted at /api/admin in app.routes.ts; ADMIN only.
@Module({
  imports: [PrismaModule, MailModule],
  controllers: [ApiAdminController],
  providers: [AdminModel, AdminService],
})
export class ApiAdminModule {}
