import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { PrismaModule } from '../prisma/prisma.module';
import { ApiEventRegistrationController } from './api-event-registration.controller';
import { EventRegistrationModel } from './event-registration.model';
import { EventRegistrationsService } from './event-registrations.service';

// Registrations of an event: rules, data and the nested JSON routes.
// Mounted at /api/events/:eventId/registrations in app.routes.ts.
// EventsModule gives the service EventsService, to check that the event exists.
@Module({
  imports: [PrismaModule, EventsModule],
  controllers: [ApiEventRegistrationController],
  providers: [EventRegistrationsService, EventRegistrationModel],
})
export class ApiEventRegistrationModule {}
