// Counts and statistics for the admin panel, read from several tables (prisma/schema.prisma).
import { Injectable } from '@nestjs/common';
import { APPLICATION_STATUSES, ApplicationStatus } from '../job-applications/job-application.model';
import { PrismaService } from '../prisma/prisma.service';
import { ROLES, Role, STATUSES, Status } from '../users/user.model';

const MONTHS_SHOWN = 6; // announcements per month: this month and the five before
const NEXT_EVENTS_SHOWN = 5; // the upcoming events listed with their registrations
const ISTANBUL_MS = 3 * 60 * 60 * 1000; // Türkiye is UTC+3 all year

export interface UpcomingEvent {
  id: number;
  title: string;
  startsAt: string;
  capacity: number | null; // null = no limit
  registrations: number;
}

export interface AdminSummary {
  users: {
    total: number;
    byStatus: Record<Status, number>;
    byRole: Record<Role, number>;
    byRoleAndStatus: Record<Role, Record<Status, number>>; // for the role × status table
  };
  // the totals, as before (the header's Admin button reads users.byStatus.PENDING)
  announcements: number;
  jobPostings: number;
  jobApplications: number;
  // the dashboard's statistics
  stats: {
    announcements: { last30Days: number; byMonth: { month: string; count: number }[] }; // month = "2026-12", oldest first
    events: { total: number; upcoming: number; past: number; registrations: number; next: UpcomingEvent[] };
    jobPostings: { open: number; closed: number }; // open = no deadline, or the deadline is today or later
    jobApplications: { byStatus: Record<ApplicationStatus, number> };
  };
}

// An object with every key set to 0, so a role or status with no rows still appears.
const zeros = <K extends string>(keys: readonly K[]): Record<K, number> =>
  Object.fromEntries(keys.map((key) => [key, 0])) as Record<K, number>;

// "2026-12" for a moment, in İstanbul time
const monthKey = (date: Date): string => new Date(date.getTime() + ISTANBUL_MS).toISOString().slice(0, 7);

@Injectable()
export class AdminModel {
  constructor(private readonly prisma: PrismaService) {}

  async summary(): Promise<AdminSummary> {
    const now = new Date();
    const today = new Date(now.toISOString().slice(0, 10)); // UTC midnight, the way deadlines are stored
    // the first day of the oldest month shown, in İstanbul time
    const local = new Date(now.getTime() + ISTANBUL_MS);
    const firstMonth = new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - (MONTHS_SHOWN - 1), 1) - ISTANBUL_MS);

    // Every query at once; each one is a COUNT or a small GROUP BY in PostgreSQL
    const [usersGrid, announcements, last30Days, recentAnnouncements, jobPostings, openPostings,
      jobApplications, applicationsByStatus, events, upcoming, registrations, nextEvents] = await Promise.all([
      this.prisma.user.groupBy({ by: ['role', 'status'], _count: { _all: true } }),
      this.prisma.announcement.count(),
      this.prisma.announcement.count({ where: { createdAt: { gte: new Date(now.getTime() - 30 * 86_400_000) } } }),
      this.prisma.announcement.findMany({ where: { createdAt: { gte: firstMonth } }, select: { createdAt: true } }),
      this.prisma.jobPosting.count(),
      this.prisma.jobPosting.count({ where: { OR: [{ deadline: null }, { deadline: { gte: today } }] } }),
      this.prisma.jobApplication.count(),
      this.prisma.jobApplication.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.event.count(),
      this.prisma.event.count({ where: { startsAt: { gt: now } } }),
      this.prisma.eventRegistration.count(),
      this.prisma.event.findMany({
        where: { startsAt: { gt: now } },
        orderBy: { startsAt: 'asc' },
        take: NEXT_EVENTS_SHOWN,
        include: { _count: { select: { registrations: true } } },
      }),
    ]);

    // users: one GROUP BY (role, status) gives the grid, the per-role and per-status counts and the total
    const byRoleAndStatus = Object.fromEntries(ROLES.map((role) => [role, zeros(STATUSES)])) as Record<Role, Record<Status, number>>;
    const byStatus = zeros(STATUSES);
    const byRole = zeros(ROLES);
    for (const row of usersGrid) {
      byRoleAndStatus[row.role][row.status] = row._count._all;
      byStatus[row.status] += row._count._all;
      byRole[row.role] += row._count._all;
    }
    const total = Object.values(byStatus).reduce((sum, n) => sum + n, 0);

    // announcements per month: every month appears, with 0 when nothing was published
    const byMonth = Array.from({ length: MONTHS_SHOWN }, (_, i) => ({
      month: monthKey(new Date(Date.UTC(local.getUTCFullYear(), local.getUTCMonth() - (MONTHS_SHOWN - 1 - i), 15))),
      count: 0,
    }));
    for (const { createdAt } of recentAnnouncements) {
      const bucket = byMonth.find((entry) => entry.month === monthKey(createdAt));
      if (bucket) bucket.count += 1;
    }

    const applicationCounts = zeros(APPLICATION_STATUSES);
    for (const row of applicationsByStatus) applicationCounts[row.status] = row._count._all;

    return {
      users: { total, byStatus, byRole, byRoleAndStatus },
      announcements,
      jobPostings,
      jobApplications,
      stats: {
        announcements: { last30Days, byMonth },
        events: {
          total: events,
          upcoming,
          past: events - upcoming,
          registrations,
          next: nextEvents.map((event) => ({
            id: event.id,
            title: event.title,
            startsAt: event.startsAt.toISOString(),
            capacity: event.capacity,
            registrations: event._count.registrations,
          })),
        },
        jobPostings: { open: openPostings, closed: jobPostings - openPostings },
        jobApplications: { byStatus: applicationCounts },
      },
    };
  }
}
