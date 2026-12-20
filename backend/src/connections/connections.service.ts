import { BadRequestException, ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { User } from '../users/user.model';
import { ConnectionModel, ConnectionStatus, PersonRow, RequestRow } from './connection.model';

const MESSAGE_MAX = 300;

// One request as the logged-in user sees it: who the other person is, and
// whether it came to them or went from them.
export interface Connection {
  id: number;
  direction: 'received' | 'sent';
  status: ConnectionStatus;
  message: string | null;
  createdAt: string;
  respondedAt: string | null;
  person: {
    role: string;
    fullName: string | null; // alumni only: students and staff have no name in the database
    profileId: number | null; // alumni only: their page is /directory/:profileId
    email: string | null; // see the e-mail rule below
  };
}

// The rules of connection requests (DDD.md 4.19):
// - any logged-in user may send one to an approved ALUMNI, but not to themselves;
// - one request per pair of people, whichever way round (409 for a second one);
// - only the receiver accepts or declines, and only while it is PENDING;
// - the sender may withdraw a PENDING request, and either side may end an
//   ACCEPTED connection; a DECLINED request stays, so it cannot simply be sent again;
// - e-mail: the receiver sees the sender's (who chose to get in touch); the
//   sender sees the alumnus's only once they accept.
@Injectable()
export class ConnectionsService {
  constructor(private readonly connectionModel: ConnectionModel) {}

  async list(user: User): Promise<Connection[]> {
    return (await this.connectionModel.forUser(user.id)).map((row) => view(row, user.id));
  }

  async send(user: User, body: unknown): Promise<Connection> {
    const b = (body && typeof body === 'object' && !Array.isArray(body) ? body : {}) as Record<string, unknown>;
    const errors: string[] = [];
    const extra = Object.keys(b).filter((key) => !['profileId', 'message'].includes(key));
    if (extra.length) errors.push(`Unknown or read-only field(s): ${extra.join(', ')}`);
    if (!Number.isInteger(b.profileId) || (b.profileId as number) < 1) errors.push('profileId must be the id of an alumni profile');
    let message: string | null = null;
    if (b.message !== undefined && b.message !== null) {
      if (typeof b.message !== 'string') errors.push('message must be text');
      else if (b.message.trim().length > MESSAGE_MAX) errors.push(`message must be at most ${MESSAGE_MAX} characters`);
      else message = b.message.trim() || null;
    }
    if (errors.length) throw new BadRequestException(errors);

    const profileId = b.profileId as number;
    const alumnus = await this.connectionModel.findAlumnus(profileId);
    if (!alumnus || alumnus.role !== 'ALUMNI' || alumnus.status !== 'ACTIVE') {
      throw new NotFoundException(`Alumnus ${profileId} not found in the directory`);
    }
    if (alumnus.userId === user.id) throw new BadRequestException(['You cannot send a request to yourself']);
    const existing = await this.connectionModel.findBetween(user.id, alumnus.userId);
    if (existing) throw new ConflictException(conflictMessage(existing, user.id));
    try {
      return view(await this.connectionModel.create(user.id, alumnus.userId, message), user.id);
    } catch (error) {
      // two clicks at the same moment: the UNIQUE (sender_id, receiver_id) index stops the second
      if ((error as { code?: string }).code === 'P2002') throw new ConflictException('You have already sent a request to this alumnus');
      throw error;
    }
  }

  async answer(user: User, id: number, body: unknown): Promise<Connection> {
    const status = (body as Record<string, unknown> | null)?.status;
    if (status !== 'ACCEPTED' && status !== 'DECLINED') throw new BadRequestException(['status must be ACCEPTED or DECLINED']);
    const request = await this.mine(user, id);
    if (request.receiverId !== user.id) throw new NotFoundException(`Request ${id} not found among the requests sent to you`);
    if (!(await this.connectionModel.answer(id, status))) throw new ConflictException(`Request ${id} has already been answered`);
    return view((await this.connectionModel.findOne(id))!, user.id);
  }

  async remove(user: User, id: number): Promise<void> {
    const request = await this.mine(user, id);
    const sender = request.senderId === user.id;
    const allowed = request.status === 'ACCEPTED' || (request.status === 'PENDING' && sender);
    if (!allowed) {
      throw new ConflictException(
        request.status === 'PENDING'
          ? 'Accept or decline this request instead of deleting it'
          : 'A declined request stays, so it cannot be sent again',
      );
    }
    await this.connectionModel.remove(id);
  }

  // A request this user sent or received; anyone else's answers 404, like a missing id
  private async mine(user: User, id: number): Promise<RequestRow> {
    const request = await this.connectionModel.findOne(id);
    if (!request || (request.senderId !== user.id && request.receiverId !== user.id)) {
      throw new NotFoundException(`Request ${id} not found`);
    }
    return request;
  }
}

function view(row: RequestRow, viewerId: number): Connection {
  const received = row.receiverId === viewerId;
  const other: PersonRow = received ? row.sender : row.receiver;
  const showEmail = received || row.status === 'ACCEPTED';
  return {
    id: row.id,
    direction: received ? 'received' : 'sent',
    status: row.status,
    message: row.message,
    createdAt: row.createdAt,
    respondedAt: row.respondedAt,
    person: { role: other.role, fullName: other.fullName, profileId: other.profileId, email: showEmail ? other.email : null },
  };
}

function conflictMessage(existing: RequestRow, userId: number): string {
  if (existing.status === 'ACCEPTED') return 'You are already connected';
  if (existing.status === 'DECLINED') {
    return existing.senderId === userId ? 'This request was declined' : 'You declined a request from this person';
  }
  return existing.senderId === userId
    ? 'You have already sent a request to this alumnus'
    : 'This alumnus has already sent you a request: answer it on your connections page';
}
