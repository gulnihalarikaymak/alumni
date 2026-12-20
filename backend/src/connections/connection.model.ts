// Reads and writes "connection_requests" (DDD.md 4.19), with just enough of the
// other person to show them: role, and the name and profile id for alumni.
// No rules and no HTTP here: ConnectionsService decides what each side may do.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import type { Role } from '../users/user.model';

// The same values as the ConnectionStatus enum in schema.prisma
export const CONNECTION_STATUSES = ['PENDING', 'ACCEPTED', 'DECLINED'] as const;
export type ConnectionStatus = (typeof CONNECTION_STATUSES)[number];

export interface PersonRow {
  userId: number;
  email: string;
  role: Role;
  profileId: number | null;
  fullName: string | null;
}

export interface RequestRow {
  id: number;
  senderId: number;
  receiverId: number;
  status: ConnectionStatus;
  message: string | null;
  createdAt: string;
  respondedAt: string | null;
  sender: PersonRow;
  receiver: PersonRow;
}

const PERSON = { select: { id: true, email: true, role: true, alumniProfile: { select: { id: true, fullName: true } } } };
const WITH_PEOPLE = { sender: PERSON, receiver: PERSON };

type UserWithProfile = { id: number; email: string; role: Role; alumniProfile: { id: number; fullName: string } | null };
const toPerson = (u: UserWithProfile): PersonRow => ({
  userId: u.id,
  email: u.email,
  role: u.role,
  profileId: u.alumniProfile?.id ?? null,
  fullName: u.alumniProfile?.fullName ?? null,
});

function toRow(r: {
  id: number;
  senderId: number;
  receiverId: number;
  status: ConnectionStatus;
  message: string | null;
  createdAt: Date;
  respondedAt: Date | null;
  sender: UserWithProfile;
  receiver: UserWithProfile;
}): RequestRow {
  return {
    id: r.id,
    senderId: r.senderId,
    receiverId: r.receiverId,
    status: r.status,
    message: r.message,
    createdAt: r.createdAt.toISOString(),
    respondedAt: r.respondedAt ? r.respondedAt.toISOString() : null,
    sender: toPerson(r.sender),
    receiver: toPerson(r.receiver),
  };
}

@Injectable()
export class ConnectionModel {
  constructor(private readonly prisma: PrismaService) {}

  // The account behind an alumni profile, or null when there is no such profile
  async findAlumnus(profileId: number): Promise<{ userId: number; role: Role; status: string } | null> {
    const row = await this.prisma.alumniProfile.findUnique({
      where: { id: profileId },
      select: { user: { select: { id: true, role: true, status: true } } },
    });
    return row ? { userId: row.user.id, role: row.user.role, status: row.user.status } : null;
  }

  // The request between two users, in either direction
  async findBetween(a: number, b: number): Promise<RequestRow | null> {
    const row = await this.prisma.connectionRequest.findFirst({
      where: { OR: [{ senderId: a, receiverId: b }, { senderId: b, receiverId: a }] },
      include: WITH_PEOPLE,
    });
    return row ? toRow(row) : null;
  }

  async findOne(id: number): Promise<RequestRow | null> {
    const row = await this.prisma.connectionRequest.findUnique({ where: { id }, include: WITH_PEOPLE });
    return row ? toRow(row) : null;
  }

  // Everything this user sent or received, newest first
  async forUser(userId: number): Promise<RequestRow[]> {
    const rows = await this.prisma.connectionRequest.findMany({
      where: { OR: [{ senderId: userId }, { receiverId: userId }] },
      orderBy: { createdAt: 'desc' },
      include: WITH_PEOPLE,
    });
    return rows.map(toRow);
  }

  async create(senderId: number, receiverId: number, message: string | null): Promise<RequestRow> {
    return toRow(await this.prisma.connectionRequest.create({ data: { senderId, receiverId, message }, include: WITH_PEOPLE }));
  }

  // Only a PENDING request changes, so two answers at the same moment cannot both win
  async answer(id: number, status: 'ACCEPTED' | 'DECLINED'): Promise<boolean> {
    const { count } = await this.prisma.connectionRequest.updateMany({
      where: { id, status: 'PENDING' },
      data: { status, respondedAt: new Date() },
    });
    return count > 0;
  }

  async remove(id: number): Promise<void> {
    await this.prisma.connectionRequest.deleteMany({ where: { id } });
  }
}
