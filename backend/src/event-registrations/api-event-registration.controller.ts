import { Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import type { Request } from 'express';
import { EventRegistration } from './event-registration.model';
import { EventRegistrationsService } from './event-registrations.service';

// Nested routes: the registrations of one event.
// Path: /api/events/:eventId/registrations, set in app.routes.ts as a child of
// /api/events, so :eventId comes from the parent path. Every route needs a login
// (auth/access-rules.ts); "me" is the logged-in user (req.user, set by AuthMiddleware).
@ApiTags('event-registrations')
@Controller()
export class ApiEventRegistrationController {
  constructor(private readonly registrationsService: EventRegistrationsService) {}

  @Get()
  @ApiOperation({ summary: "List one event's registrations, the earliest first" })
  @ApiParam({ name: 'eventId', type: Number, example: 1 })
  findAll(@Param('eventId', ParseIntPipe) eventId: number): Promise<EventRegistration[]> {
    return this.registrationsService.findByEvent(eventId);
  }

  @Get('me')
  @ApiOperation({ summary: 'My registration for this event', description: '404 when I am not registered' })
  @ApiParam({ name: 'eventId', type: Number, example: 1 })
  findMine(@Param('eventId', ParseIntPipe) eventId: number, @Req() req: Request): Promise<EventRegistration> {
    return this.registrationsService.findMine(eventId, req.user!);
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({
    summary: 'Register me for this event',
    description: 'No body. 400 if the event has started, 409 if it is full or I am already registered.',
  })
  @ApiParam({ name: 'eventId', type: Number, example: 1 })
  register(@Param('eventId', ParseIntPipe) eventId: number, @Req() req: Request): Promise<EventRegistration> {
    return this.registrationsService.register(eventId, req.user!);
  }

  @Delete('me')
  @HttpCode(204)
  @ApiOperation({ summary: 'Cancel my registration', description: 'Only before the event starts' })
  @ApiParam({ name: 'eventId', type: Number, example: 1 })
  cancel(@Param('eventId', ParseIntPipe) eventId: number, @Req() req: Request): Promise<void> {
    return this.registrationsService.cancel(eventId, req.user!);
  }
}
