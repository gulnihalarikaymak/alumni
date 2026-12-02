// Storage for "forgot my password": the password_resets table and the user's
// password (prisma/schema.prisma, DDD.md 4.15). No rules and no HTTP here.
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { User, toUser } from '../users/user.model';

export interface StoredReset {
  user: User;
  expiresAt: Date;
}

@Injectable()
export class PasswordResetModel {
  constructor(private readonly prisma: PrismaService) {}

  async findUserByEmail(email: string): Promise<User | undefined> {
    const row = await this.prisma.user.findUnique({ where: { email } });
    return row ? toUser(row) : undefined;
  }

  // A new link replaces the user's older links, so only the newest one works.
  async replaceReset(userId: number, tokenHash: string, expiresAt: Date): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.passwordReset.deleteMany({ where: { userId } }),
      this.prisma.passwordReset.create({ data: { userId, tokenHash, expiresAt } }),
    ]);
  }

  async findReset(tokenHash: string): Promise<StoredReset | undefined> {
    const row = await this.prisma.passwordReset.findUnique({ where: { tokenHash }, include: { user: true } });
    return row ? { user: toUser(row.user), expiresAt: row.expiresAt } : undefined;
  }

  async deleteReset(tokenHash: string): Promise<void> {
    await this.prisma.passwordReset.deleteMany({ where: { tokenHash } });
  }

  // One transaction: the new password, no more reset links, and every session
  // ends, so whoever knew the old password is logged out everywhere.
  async setPassword(userId: number, passwordHash: string): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.user.update({ where: { id: userId }, data: { passwordHash } }),
      this.prisma.passwordReset.deleteMany({ where: { userId } }),
      this.prisma.session.deleteMany({ where: { userId } }),
    ]);
  }
}
