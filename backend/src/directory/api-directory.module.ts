import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiDirectoryController } from './api-directory.controller';
import { DirectoryModel } from './directory.model';
import { DirectoryService } from './directory.service';

// The alumni directory. Mounted at /api/directory in app.routes.ts; needs a login.
@Module({
  imports: [PrismaModule],
  controllers: [ApiDirectoryController],
  providers: [DirectoryService, DirectoryModel],
})
export class ApiDirectoryModule {}
