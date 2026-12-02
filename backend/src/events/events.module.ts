import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { EventModel } from './event.model';
import { EventsService } from './events.service';

// Shared core of the events feature: rules (service) and data (model).
// No controllers and no URL. ApiEventModule imports it; registrations will too.
@Module({
  imports: [PrismaModule],
  providers: [EventsService, EventModel],
  exports: [EventsService],
})
export class EventsModule {}
