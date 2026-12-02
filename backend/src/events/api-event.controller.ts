import { Body, Controller, Delete, Get, HttpCode, Param, ParseIntPipe, Patch, Post, Put } from '@nestjs/common';
import { ApiBody, ApiOperation, ApiParam, ApiTags } from '@nestjs/swagger';
import { Event } from './event.model';
import { EventsService } from './events.service';

const EVENT_BODY = {
  schema: {
    type: 'object',
    properties: {
      title: { type: 'string', maxLength: 120, example: 'Kariyer Günü' },
      description: { type: 'string', nullable: true, maxLength: 2000 },
      startsAt: { type: 'string', example: '2027-03-15T14:00', description: 'İstanbul time without a zone, or ISO with a zone' },
      location: { type: 'string', nullable: true, maxLength: 120, example: 'İstanbul' },
      capacity: { type: 'integer', nullable: true, minimum: 1, description: 'null = no limit' },
    },
  },
};

// JSON routes for events. Path: /api/events, set in app.routes.ts.
// Reading is public; changes need a login (auth/access-rules.ts).
@ApiTags('events')
@Controller()
export class ApiEventController {
  constructor(private readonly eventsService: EventsService) {}

  @Get()
  @ApiOperation({ summary: 'List all events, the soonest first' })
  findAll(): Promise<Event[]> {
    return this.eventsService.findAll();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get one event' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  findOne(@Param('id', ParseIntPipe) id: number): Promise<Event> {
    return this.eventsService.findOne(id);
  }

  @Post()
  @HttpCode(201)
  @ApiOperation({ summary: 'Create an event', description: 'title and startsAt required; startsAt must be in the future' })
  @ApiBody(EVENT_BODY)
  create(@Body() body: unknown): Promise<Event> {
    return this.eventsService.create(body);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Replace an event' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody(EVENT_BODY)
  replace(@Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<Event> {
    return this.eventsService.replace(id, body);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update part of an event' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  @ApiBody(EVENT_BODY)
  update(@Param('id', ParseIntPipe) id: number, @Body() body: unknown): Promise<Event> {
    return this.eventsService.update(id, body);
  }

  @Delete(':id')
  @HttpCode(204)
  @ApiOperation({ summary: 'Delete an event and its registrations' })
  @ApiParam({ name: 'id', type: Number, example: 1 })
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.eventsService.remove(id);
  }
}
