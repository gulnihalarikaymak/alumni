import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Event } from '../events/event.model';
import { EventsService } from '../events/events.service';
import { User } from '../users/user.model';
import { EventRegistration, EventRegistrationModel } from './event-registration.model';

// Business rules for registering to events (DDD.md 4.7). Storage is the model's job.
// The user always comes from the login (req.user), never from the request body,
// so nobody can register or cancel someone else.
@Injectable()
export class EventRegistrationsService {
  constructor(
    private readonly registrationModel: EventRegistrationModel,
    private readonly eventsService: EventsService,
  ) {}

  async findByEvent(eventId: number): Promise<EventRegistration[]> {
    await this.eventsService.findOne(eventId); // 404 for an unknown event
    return this.registrationModel.findByEvent(eventId);
  }

  // GET .../registrations/me: 404 when the user is not registered
  async findMine(eventId: number, user: User): Promise<EventRegistration> {
    await this.eventsService.findOne(eventId);
    const registration = await this.registrationModel.findOne(eventId, user.id);
    if (!registration) throw new NotFoundException(`You are not registered for event ${eventId}`);
    return registration;
  }

  // POST: rules in order: the event exists (404), has not started (400),
  // has a free seat (409), and the user is not registered yet (409)
  async register(eventId: number, user: User): Promise<EventRegistration> {
    const event = await this.eventsService.findOne(eventId);
    this.assertNotStarted(event);

    const result = await this.registrationModel.createIfSeat(eventId, user.id);
    if (result === 'missing') throw new NotFoundException(`Event ${eventId} not found`);
    if (result === 'full') throw new ConflictException(`Event ${eventId} is full`);
    if (result === 'duplicate') throw new ConflictException(`You are already registered for event ${eventId}`);
    return result;
  }

  // DELETE .../registrations/me: only before the event starts
  async cancel(eventId: number, user: User): Promise<void> {
    const event = await this.eventsService.findOne(eventId);
    this.assertNotStarted(event);
    if (!(await this.registrationModel.delete(eventId, user.id))) {
      throw new NotFoundException(`You are not registered for event ${eventId}`);
    }
  }

  private assertNotStarted(event: Event): void {
    if (new Date(event.startsAt).getTime() <= Date.now()) {
      throw new BadRequestException(`Event ${event.id} has already started`);
    }
  }
}
