import { BadRequestException, Injectable } from '@nestjs/common';
import { MailService } from '../mail/mail.service';
import { User } from '../users/user.model';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export interface MailTestResult {
  sent: boolean;
  to: string;
  message: string;
}

// Rules for the admin panel's actions. Counts are read straight from AdminModel.
@Injectable()
export class AdminService {
  constructor(private readonly mailService: MailService) {}

  // The mail test: sends one e-mail through MailService, so an admin can check
  // the Mailtrap settings in .env without signing up a new account.
  // Body: { to? }. Without "to" the e-mail goes to the admin's own address.
  async sendTestMail(body: unknown, admin: User): Promise<MailTestResult> {
    const b = (body && typeof body === 'object' && !Array.isArray(body) ? body : {}) as Record<string, unknown>;
    const unknownFields = Object.keys(b).filter((k) => k !== 'to');
    if (unknownFields.length) throw new BadRequestException([`Unknown field(s): ${unknownFields.join(', ')}`]);

    if (b.to !== undefined && typeof b.to !== 'string') throw new BadRequestException(['to must be text']);
    const to = typeof b.to === 'string' && b.to.trim() ? b.to.trim().toLowerCase() : admin.email;
    if (!EMAIL_RE.test(to)) throw new BadRequestException(['to must be a valid e-mail address']);

    const result = await this.mailService.send({
      to,
      subject: 'ATS mail test',
      category: 'mail-test',
      text: [
        'Hello,',
        '',
        `This is a test e-mail from the Alumni Tracking System admin panel, sent by ${admin.email}.`,
        `Sent at ${new Date().toISOString()}. If you can read it, mailing works.`,
        '',
        'Alumni Tracking System',
      ].join('\n'),
    });

    return {
      sent: result.sent,
      to,
      message: result.sent ? 'Mailtrap accepted the test e-mail. Open your Mailtrap sandbox to read it.' : `Not sent. ${result.reason}`,
    };
  }
}
