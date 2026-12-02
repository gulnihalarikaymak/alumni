import { BadRequestException, Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';
import { MailService } from '../mail/mail.service';
import { PwnedPasswordsService, breachedPasswordMessage } from '../pwned-passwords/pwned-passwords.service';
import { hashToken } from './auth.service';
import { hashPassword } from './password';
import { PasswordResetModel } from './password-reset.model';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const RESET_MINUTES = 60;
// The same answer whether the e-mail has an account or not, so the form cannot
// be used to find out who is registered.
export const RESET_REQUESTED =
  'If an account uses this e-mail, we sent it a link to reset the password. The link works for 60 minutes.';
const BAD_LINK = 'This reset link is invalid or has expired. Ask for a new one.';

// The address in the e-mail's link. It comes from .env, never from the request's
// Host header: otherwise a forged Host could send users a link to another site.
const appUrl = () => (process.env.APP_URL?.trim() || 'http://localhost:3000').replace(/\/+$/, '');

// "Forgot my password" (DDD.md 4.15): rules here, storage in PasswordResetModel,
// the e-mails through MailService (an outside service).
@Injectable()
export class PasswordResetService {
  constructor(
    private readonly resetModel: PasswordResetModel,
    private readonly mailService: MailService,
    private readonly pwnedPasswords: PwnedPasswordsService,
  ) {}

  // POST /api/auth/forgot-password { email }
  async requestReset(body: unknown): Promise<{ message: string }> {
    const b = this.fields(body, ['email']);
    const email = typeof b.email === 'string' ? b.email.trim().toLowerCase() : '';
    if (!EMAIL_RE.test(email)) throw new BadRequestException(['email must be a valid e-mail address']);

    const user = await this.resetModel.findUserByEmail(email);
    if (user) {
      // A random token for the link; the table keeps only its hash.
      const token = randomBytes(32).toString('base64url');
      await this.resetModel.replaceReset(user.id, hashToken(token), new Date(Date.now() + RESET_MINUTES * 60 * 1000));
      // Not awaited: waiting for Mailtrap (about a second) would make the answer
      // slower for registered e-mails, and the delay would give them away.
      void this.mailService.send({
        to: user.email,
        subject: 'Reset your password',
        category: 'password-reset',
        text: [
          'Hello,',
          '',
          'Someone asked to reset the password of your Alumni Tracking System account.',
          `Open this link within ${RESET_MINUTES} minutes to choose a new password:`,
          '',
          `${appUrl()}/reset-password?token=${token}`,
          '',
          'If it was not you, ignore this e-mail: your password stays the same.',
          '',
          'Alumni Tracking System',
        ].join('\n'),
      });
    }
    return { message: RESET_REQUESTED };
  }

  // POST /api/auth/reset-password { token, password }
  async resetPassword(body: unknown): Promise<void> {
    const b = this.fields(body, ['token', 'password']);
    const errors: string[] = [];
    const token = typeof b.token === 'string' ? b.token.trim() : '';
    if (!token) errors.push('token is required');
    // the same password rule as registration (DDD 4.10)
    const password = typeof b.password === 'string' ? b.password : '';
    if (b.password === undefined) errors.push('password is required');
    else if (password.length < 8 || password.length > 128) errors.push('password must be 8–128 characters');
    if (errors.length) throw new BadRequestException(errors);

    const tokenHash = hashToken(token);
    const reset = await this.resetModel.findReset(tokenHash);
    if (!reset) throw new BadRequestException([BAD_LINK]);
    if (reset.expiresAt.getTime() <= Date.now()) {
      await this.resetModel.deleteReset(tokenHash);
      throw new BadRequestException([BAD_LINK]);
    }
    // The same breached-password rule as registration; the link stays valid for another try.
    const breached = await this.pwnedPasswords.timesSeen(password);
    if (breached) throw new BadRequestException([breachedPasswordMessage(breached)]);

    await this.resetModel.setPassword(reset.user.id, await hashPassword(password));
    // Tell the owner, so a change they did not make does not go unnoticed.
    await this.mailService.send({
      to: reset.user.email,
      subject: 'Your password was changed',
      category: 'password-reset',
      text: [
        'Hello,',
        '',
        'The password of your Alumni Tracking System account was just changed, and every login was ended.',
        'If it was not you, ask for a new reset link at once and tell an admin.',
        '',
        'Alumni Tracking System',
      ].join('\n'),
    });
  }

  // The body as an object; any other field is a 400.
  private fields(body: unknown, allowed: string[]): Record<string, unknown> {
    const b = (body && typeof body === 'object' && !Array.isArray(body) ? body : {}) as Record<string, unknown>;
    const unknownFields = Object.keys(b).filter((k) => !allowed.includes(k));
    if (unknownFields.length) throw new BadRequestException([`Unknown field(s): ${unknownFields.join(', ')}`]);
    return b;
  }
}
