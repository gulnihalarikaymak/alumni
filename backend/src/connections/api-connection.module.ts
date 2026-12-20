import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiConnectionController } from './api-connection.controller';
import { ConnectionModel } from './connection.model';
import { ConnectionsService } from './connections.service';

// Connection requests to alumni. Mounted at /api/connections in app.routes.ts; needs a login.
@Module({
  imports: [PrismaModule],
  controllers: [ApiConnectionController],
  providers: [ConnectionsService, ConnectionModel],
})
export class ApiConnectionModule {}
