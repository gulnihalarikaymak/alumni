import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.model';
import { NotificationModel } from './notification.model';

const DAY = 24 * 60 * 60 * 1000;
const RECENT_DAYS = 14; // answers, application news and announcements from the last two weeks
const EVENT_DAYS = 7; // a reminder for registered events in the coming week
const MAX = 20;

// One notification. The page writes the sentence in the reader's language from
// `kind` and the fields; `href` is where a click goes; `action` marks the ones that
// wait for this user to do something (they stay until it is done).
export interface Notification {
  kind: 'connection-request' | 'connection-answer' | 'application-status' | 'announcement' | 'event-reminder' | 'accounts-pending';
  time: string;
  href: string;
  action: boolean;
  name?: string | null; // the other person, for alumni
  role?: string; // the other person's role, when they have no name
  title?: string; // the posting, announcement or event
  status?: string; // the new status of a request or an application
  count?: number; // accounts waiting for approval
  startsAt?: string; // the event's start
  message?: string | null; // the note on a request
}

type Person = { role: string; alumniProfile: { id: number; fullName: string } | null };

// The notifications of the logged-in user (DDD.md 4.20), newest first. Nothing is stored:
// each one is read from the row it is about, so it can never point at something deleted.
@Injectable()
export class NotificationsService {
  constructor(private readonly notificationModel: NotificationModel) {}

  async list(user: User): Promise<Notification[]> {
    const now = Date.now();
    const since = new Date(now - RECENT_DAYS * DAY);
    const [waiting, answered, applications, announcements, registrations, pending] = await Promise.all([
      this.notificationModel.waitingRequests(user.id),
      this.notificationModel.answeredRequests(user.id, since),
      this.notificationModel.changedApplications(user.id, since),
      this.notificationModel.announcementsSince(since),
      this.notificationModel.upcomingRegistrations(user.id, new Date(now + EVENT_DAYS * DAY)),
      user.role === 'ADMIN' ? this.notificationModel.pendingAccounts() : null,
    ]);
    const person = (p: Person) => ({ name: p.alumniProfile?.fullName ?? null, role: p.role });
    const items: Notification[] = [
      ...waiting.map((r) => ({
        kind: 'connection-request' as const, time: r.createdAt.toISOString(), href: '/connections', action: true,
        ...person(r.sender), message: r.message,
      })),
      ...answered.map((r) => ({
        kind: 'connection-answer' as const, time: r.respondedAt!.toISOString(),
        href: r.receiver.alumniProfile ? '/directory/' + r.receiver.alumniProfile.id : '/connections', action: false,
        ...person(r.receiver), status: r.status,
      })),
      ...applications.map((a) => ({
        kind: 'application-status' as const, time: a.updatedAt.toISOString(), href: '/job-applications/' + a.id, action: false,
        title: a.jobPosting.title + ', ' + a.jobPosting.company, status: a.status,
      })),
      ...announcements.map((a) => ({
        kind: 'announcement' as const, time: a.createdAt.toISOString(), href: '/announcements/' + a.id, action: false, title: a.title,
      })),
      // a reminder counts from a week before the event, so it is new when that week starts
      ...registrations.map(({ event }) => ({
        kind: 'event-reminder' as const, time: new Date(Math.min(now, event.startsAt.getTime() - EVENT_DAYS * DAY)).toISOString(),
        href: '/events/' + event.id, action: false, title: event.title, startsAt: event.startsAt.toISOString(),
      })),
      ...(pending && pending.count > 0
        ? [{ kind: 'accounts-pending' as const, time: pending.latest!.toISOString(), href: '/admin', action: true, count: pending.count }]
        : []),
    ];
    return items.sort((a, b) => b.time.localeCompare(a.time)).slice(0, MAX);
  }
}
