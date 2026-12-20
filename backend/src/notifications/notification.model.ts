// Reads the rows that notifications are made from (DDD.md 4.20). There is no
// notifications table: each notification is a fact already in the database.
// No rules here: NotificationsService decides who gets what.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const PERSON = { select: { role: true, alumniProfile: { select: { id: true, fullName: true } } } };

@Injectable()
export class NotificationModel {
  constructor(private readonly prisma: PrismaService) {}

  // Requests sent to this user and not yet answered
  waitingRequests(userId: number) {
    return this.prisma.connectionRequest.findMany({
      where: { receiverId: userId, status: 'PENDING' },
      orderBy: { createdAt: 'desc' },
      select: { id: true, message: true, createdAt: true, sender: PERSON },
    });
  }

  // Requests this user sent that were answered since `since`
  answeredRequests(userId: number, since: Date) {
    return this.prisma.connectionRequest.findMany({
      where: { senderId: userId, status: { not: 'PENDING' }, respondedAt: { gte: since } },
      orderBy: { respondedAt: 'desc' },
      select: { id: true, status: true, respondedAt: true, receiver: PERSON },
    });
  }

  // This user's applications whose status moved on from SUBMITTED since `since`
  changedApplications(userId: number, since: Date) {
    return this.prisma.jobApplication.findMany({
      where: { applicantId: userId, status: { not: 'SUBMITTED' }, updatedAt: { gte: since } },
      orderBy: { updatedAt: 'desc' },
      select: { id: true, status: true, updatedAt: true, jobPosting: { select: { title: true, company: true } } },
    });
  }

  announcementsSince(since: Date) {
    return this.prisma.announcement.findMany({
      where: { createdAt: { gte: since } },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: { id: true, title: true, createdAt: true },
    });
  }

  // Events this user registered for that start between now and `until`
  upcomingRegistrations(userId: number, until: Date) {
    return this.prisma.eventRegistration.findMany({
      where: { userId, event: { startsAt: { gte: new Date(), lte: until } } },
      orderBy: { event: { startsAt: 'asc' } },
      select: { event: { select: { id: true, title: true, startsAt: true } } },
    });
  }

  // Accounts waiting for an admin's approval, and the newest of them
  async pendingAccounts(): Promise<{ count: number; latest: Date | null }> {
    const [count, latest] = await Promise.all([
      this.prisma.user.count({ where: { status: 'PENDING' } }),
      this.prisma.user.findFirst({ where: { status: 'PENDING' }, orderBy: { createdAt: 'desc' }, select: { createdAt: true } }),
    ]);
    return { count, latest: latest?.createdAt ?? null };
  }
}
