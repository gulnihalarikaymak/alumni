import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { Event, EventChanges, EventModel } from './event.model';

const TITLE_MAX = 120;
const DESCRIPTION_MAX = 2000;
const LOCATION_MAX = 120;
const CAPACITY_MAX = 100_000;
const FIELDS = ['title', 'description', 'startsAt', 'location', 'capacity'];
// "2027-03-15T14:00" (the browser's date-time field) or a full ISO time with a zone,
// such as "2027-03-15T11:00:00.000Z" or "2027-03-15T14:00+03:00".
const DATE_TIME_RE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})?$/;
// A time without a zone is İstanbul time. Türkiye stays on UTC+3 all year (no summer time).
const ISTANBUL_OFFSET = '+03:00';

type Mode = 'create' | 'replace' | 'update';

// Business rules for events (DDD.md 4.6). Storage is the EventModel's job.
@Injectable()
export class EventsService {
  constructor(private readonly eventModel: EventModel) {}

  findAll(): Promise<Event[]> {
    return this.eventModel.findAll();
  }

  async findOne(id: number): Promise<Event> {
    const event = await this.eventModel.findById(id);
    if (!event) throw new NotFoundException(`Event ${id} not found`);
    return event;
  }

  // POST: title and startsAt required; a new event cannot start in the past
  create(body: unknown): Promise<Event> {
    const f = this.validate(body, 'create');
    return this.eventModel.create({
      title: f.title!,
      description: f.description!,
      startsAt: f.startsAt!,
      location: f.location!,
      capacity: f.capacity!,
    });
  }

  // PUT: full replacement; optional fields left out become empty (null)
  async replace(id: number, body: unknown): Promise<Event> {
    const current = await this.findOne(id);
    const f = this.validate(body, 'replace', current);
    this.assertSeatsForRegistered(current, f);
    return (await this.eventModel.update(id, f))!;
  }

  // PATCH: partial update, at least one field
  async update(id: number, body: unknown): Promise<Event> {
    const current = await this.findOne(id);
    const f = this.validate(body, 'update', current);
    this.assertSeatsForRegistered(current, f);
    return (await this.eventModel.update(id, f))!;
  }

  // The seats cannot drop below the people already registered (409): they keep their place.
  private assertSeatsForRegistered(current: Event, f: EventChanges): void {
    if (typeof f.capacity === 'number' && f.capacity < current.registrationCount) {
      throw new ConflictException(
        `Event ${current.id} already has ${current.registrationCount} registrations: capacity must be at least ${current.registrationCount}`,
      );
    }
  }

  async remove(id: number): Promise<void> {
    if (!(await this.eventModel.delete(id))) throw new NotFoundException(`Event ${id} not found`);
  }

  // current: the stored event when editing, so a past event can still get a new
  // description without moving its date.
  private validate(body: unknown, mode: Mode, current?: Event): EventChanges {
    const errors: string[] = [];
    const b = (body && typeof body === 'object' && !Array.isArray(body) ? body : {}) as Record<string, unknown>;

    const unknownFields = Object.keys(b).filter((k) => !FIELDS.includes(k));
    if (unknownFields.length) errors.push(`Unknown or read-only field(s): ${unknownFields.join(', ')}`);

    const required = mode !== 'update';
    const out: EventChanges = {};

    // title: required text, trimmed
    if (b.title === undefined) {
      if (required) errors.push('title is required');
    } else {
      const title = typeof b.title === 'string' ? b.title.trim() : '';
      if (!title) errors.push('title must not be empty');
      else if (title.length > TITLE_MAX) errors.push(`title must be at most ${TITLE_MAX} characters`);
      else out.title = title;
    }

    // description and location: optional text; null or "" = not stated
    const checkOptional = (field: 'description' | 'location', max: number) => {
      if (b[field] === undefined) {
        if (required) out[field] = null;
        return;
      }
      if (b[field] === null) out[field] = null;
      else if (typeof b[field] !== 'string') errors.push(`${field} must be a string or null`);
      else if ((b[field] as string).trim().length > max) errors.push(`${field} must be at most ${max} characters`);
      else out[field] = (b[field] as string).trim() || null;
    };
    checkOptional('description', DESCRIPTION_MAX);
    checkOptional('location', LOCATION_MAX);

    // startsAt: a real date and time; a new or moved event must be in the future
    if (b.startsAt === undefined) {
      if (required) errors.push('startsAt is required');
    } else {
      const raw = typeof b.startsAt === 'string' ? b.startsAt.trim() : '';
      const withZone = /(Z|[+-]\d{2}:\d{2})$/.test(raw) ? raw : raw + ISTANBUL_OFFSET;
      const time = new Date(withZone);
      if (!DATE_TIME_RE.test(raw) || isNaN(time.getTime()) || !sameCalendarDay(raw, withZone)) {
        errors.push('startsAt must be a date and time, for example 2027-03-15T14:00 (İstanbul time)');
      } else {
        const iso = time.toISOString();
        const moved = iso !== current?.startsAt;
        if (moved && time.getTime() <= Date.now()) errors.push('startsAt must be in the future');
        else out.startsAt = iso;
      }
    }

    // capacity: a whole number of seats; null or "" = no limit
    if (b.capacity === undefined) {
      if (required) out.capacity = null;
    } else if (b.capacity === null || b.capacity === '') {
      out.capacity = null;
    } else if (!Number.isInteger(b.capacity) || (b.capacity as number) < 1 || (b.capacity as number) > CAPACITY_MAX) {
      errors.push(`capacity must be a whole number from 1 to ${CAPACITY_MAX}, or null for no limit`);
    } else {
      out.capacity = b.capacity as number;
    }

    if (mode === 'update' && !errors.length && Object.keys(out).length === 0) {
      errors.push(`Send at least one of: ${FIELDS.join(', ')}`);
    }

    if (errors.length) throw new BadRequestException(errors);
    return out;
  }
}

// 2027-02-30T10:00 passes the pattern, and Date quietly turns it into 2 March.
// Reading the day back in the same zone catches that.
function sameCalendarDay(raw: string, withZone: string): boolean {
  // the zone in minutes: "+03:00" → 180, "-05:30" → -330, "Z" → 0
  const zone = withZone.match(/([+-])(\d{2}):(\d{2})$/);
  const minutes = zone ? (zone[1] === '-' ? -1 : 1) * (Number(zone[2]) * 60 + Number(zone[3])) : 0;
  const local = new Date(new Date(withZone).getTime() + minutes * 60_000);
  return local.toISOString().slice(0, 10) === raw.slice(0, 10);
}
