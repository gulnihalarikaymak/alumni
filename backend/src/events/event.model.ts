// The Event model and the "events" table (prisma/schema.prisma, DDD.md 4.6).
// The table has existed since the first migration; this is its first code.
// Each event also reports how many registrations it has (event_registrations, 4.7).
import { Injectable } from '@nestjs/common';
import { Event as EventRow } from '../generated/prisma/client';
import { MAX_ID, isRecordNotFound } from '../prisma/prisma.helpers';
import { PrismaService } from '../prisma/prisma.service';

// Every query also counts the event's registrations (one COUNT per event, done by Prisma)
const WITH_COUNT = { _count: { select: { registrations: true } } } as const;

export interface Event {
  id: number;
  title: string;
  description: string | null;
  startsAt: string; // ISO date-time in UTC
  location: string | null;
  capacity: number | null; // null = no limit
  registrationCount: number; // read from event_registrations, not a column
}

// Fields the caller provides; id is set by the database.
export type NewEvent = Omit<Event, 'id' | 'registrationCount'>;
export type EventChanges = Partial<NewEvent>;

/**
 * Owns the event data and the CRUD operations on it, through Prisma.
 * No validation and no HTTP here: a missing record is reported as undefined
 * or false, and EventsService decides what that means (404).
 */
@Injectable()
export class EventModel {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: NewEvent): Promise<Event> {
    return toEvent(
      await this.prisma.event.create({ data: { ...data, startsAt: new Date(data.startsAt) }, include: WITH_COUNT }),
    );
  }

  // READ: all events in date order, the soonest first
  async findAll(): Promise<Event[]> {
    const rows = await this.prisma.event.findMany({ orderBy: [{ startsAt: 'asc' }, { id: 'asc' }], include: WITH_COUNT });
    return rows.map(toEvent);
  }

  async findById(id: number): Promise<Event | undefined> {
    if (id > MAX_ID) return undefined;
    const row = await this.prisma.event.findUnique({ where: { id }, include: WITH_COUNT });
    return row ? toEvent(row) : undefined;
  }

  // UPDATE: changes only the fields given; used by both PUT and PATCH
  async update(id: number, changes: EventChanges): Promise<Event | undefined> {
    if (id > MAX_ID) return undefined;
    const { startsAt, ...rest } = changes;
    try {
      return toEvent(
        await this.prisma.event.update({
          where: { id },
          data: { ...rest, ...(startsAt === undefined ? {} : { startsAt: new Date(startsAt) }) },
          include: WITH_COUNT,
        }),
      );
    } catch (err) {
      if (isRecordNotFound(err)) return undefined;
      throw err;
    }
  }

  // DELETE: true if a record was removed; its registrations go with it (ON DELETE CASCADE)
  async delete(id: number): Promise<boolean> {
    if (id > MAX_ID) return false;
    try {
      await this.prisma.event.delete({ where: { id } });
      return true;
    } catch (err) {
      if (isRecordNotFound(err)) return false;
      throw err;
    }
  }
}

function toEvent(row: EventRow & { _count: { registrations: number } }): Event {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startsAt: row.startsAt.toISOString(),
    location: row.location,
    capacity: row.capacity,
    registrationCount: row._count.registrations,
  };
}
