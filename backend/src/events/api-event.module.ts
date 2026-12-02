import { Module } from '@nestjs/common';
import { ApiEventController } from './api-event.controller';
import { EventsModule } from './events.module';

// JSON routes for events. Mounted at /api/events in app.routes.ts.
@Module({
  imports: [EventsModule],
  controllers: [ApiEventController],
})
export class ApiEventModule {}
