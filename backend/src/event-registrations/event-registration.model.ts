// The EventRegistration model and the "event_registrations" table
// (prisma/schema.prisma, DDD.md 4.7). One row = one user registered for one event.
import { Injectable } from '@nestjs/common';
import { EventRegistration as RegistrationRow, User as UserRow } from '../generated/prisma/client';
import { isUniqueViolation } from '../prisma/prisma.helpers';
import { PrismaService } from '../prisma/prisma.service';
import { Role } from '../users/user.model';

export interface EventRegistration {
  id: number;
  eventId: number;
  userId: number;
  createdAt: string;
  user: { id: number; email: string; role: Role }; // who registered (no password hash, no status)
}

// What createIfSeat can answer besides the new registration
export type NotCreated = 'full' | 'duplicate' | 'missing';

/**
 * Owns the registrations. No rules and no HTTP here: EventRegistrationsService
 * decides what "full", "duplicate" or "missing" means (409 / 404).
 */
@Injectable()
export class EventRegistrationModel {
  constructor(private readonly prisma: PrismaService) {}

  // One event's registrations, the earliest first
  async findByEvent(eventId: number): Promise<EventRegistration[]> {
    const rows = await this.prisma.eventRegistration.findMany({
      where: { eventId },
      orderBy: { createdAt: 'asc' },
      include: { user: true },
    });
    return rows.map(toRegistration);
  }

  async findOne(eventId: number, userId: number): Promise<EventRegistration | undefined> {
    const row = await this.prisma.eventRegistration.findUnique({
      where: { eventId_userId: { eventId, userId } },
      include: { user: true },
    });
    return row ? toRegistration(row) : undefined;
  }

  // Registers the user if a seat is free, in one transaction.
  // SELECT ... FOR UPDATE locks the event's row until the transaction ends, so when
  // two people ask for the last seat at the same moment, the second one waits, then
  // counts again and sees the event full. Without the lock both could count
  // "one seat left" and both get in.
  async createIfSeat(eventId: number, userId: number): Promise<EventRegistration | NotCreated> {
    try {
      return await this.prisma.$transaction(async (tx) => {
        const [event] = await tx.$queryRaw<{ capacity: number | null }[]>`
          SELECT capacity FROM events WHERE id = ${eventId} FOR UPDATE`;
        if (!event) return 'missing'; // deleted in the meantime
        if (event.capacity !== null) {
          const taken = await tx.eventRegistration.count({ where: { eventId } });
          if (taken >= event.capacity) return 'full';
        }
        return toRegistration(
          await tx.eventRegistration.create({ data: { eventId, userId }, include: { user: true } }),
        );
      });
    } catch (err) {
      // UNIQUE (event_id, user_id): this user is already registered
      if (isUniqueViolation(err)) return 'duplicate';
      throw err;
    }
  }

  // DELETE: true if a registration was removed
  async delete(eventId: number, userId: number): Promise<boolean> {
    const { count } = await this.prisma.eventRegistration.deleteMany({ where: { eventId, userId } });
    return count > 0;
  }
}

function toRegistration(row: RegistrationRow & { user: UserRow }): EventRegistration {
  return {
    id: row.id,
    eventId: row.eventId,
    userId: row.userId,
    createdAt: row.createdAt.toISOString(),
    user: { id: row.user.id, email: row.user.email, role: row.user.role },
  };
}
