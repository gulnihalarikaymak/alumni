import { Injectable, Logger } from '@nestjs/common';
import { writeErrorLog } from '../common/error-log';

export interface Mail {
  to: string;
  subject: string;
  text: string;
  category?: string; // a label shown in Mailtrap, e.g. "registration"
}

// The Mailtrap Email Sandbox API: every message lands in the test inbox
// (sandbox) with this id instead of the real address, so no one gets an e-mail.
const SANDBOX_URL = 'https://sandbox.api.mailtrap.io/api/send/';
const TIMEOUT_MS = 5000;

// The only code that knows the mail provider (README: Outside services).
// Feature services call send(); controllers and models never do.
// Settings come from .env (see .env.example). Without MAILTRAP_API_TOKEN and
// MAILTRAP_INBOX_ID mailing is off: send() only writes a log line.
@Injectable()
export class MailService {
  private readonly logger = new Logger('Mail');
  private readonly token = process.env.MAILTRAP_API_TOKEN?.trim();
  private readonly inboxId = process.env.MAILTRAP_INBOX_ID?.trim();
  private readonly fromEmail = process.env.MAIL_FROM_EMAIL?.trim() || 'ats@example.com';

  // Sends one plain-text e-mail. Returns true when Mailtrap accepted it.
  // It never throws: a mail problem must not undo the record that was just saved,
  // so the failure goes to the terminal and logs/error.logs instead.
  async send(mail: Mail): Promise<boolean> {
    if (!this.token || !this.inboxId) {
      this.logger.log(`Mailing is off (no MAILTRAP_API_TOKEN / MAILTRAP_INBOX_ID): "${mail.subject}" not sent`);
      return false;
    }

    try {
      const response = await fetch(SANDBOX_URL + encodeURIComponent(this.inboxId), {
        method: 'POST',
        headers: {
          'Api-Token': this.token,
          'Content-Type': 'application/json',
          'User-Agent': 'ats-backend',
        },
        body: JSON.stringify({
          from: { email: this.fromEmail, name: 'Alumni Tracking System' },
          to: [{ email: mail.to }],
          subject: mail.subject,
          text: mail.text,
          category: mail.category,
        }),
        // A slow provider must not hold the request: give up after 5 seconds.
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });

      if (!response.ok) {
        // Mailtrap answers errors as { success: false, errors: [...] }
        const body = (await response.json().catch(() => ({}))) as { errors?: unknown };
        this.fail(mail, `Mailtrap answered ${response.status}: ${JSON.stringify(body.errors ?? body)}`);
        return false;
      }
      this.logger.log(`"${mail.subject}" sent to the Mailtrap sandbox`);
      return true;
    } catch (error) {
      this.fail(mail, (error as Error).message); // network error or timeout
      return false;
    }
  }

  private fail(mail: Mail, reason: string): void {
    this.logger.error(`"${mail.subject}" not sent: ${reason}`);
    writeErrorLog(`${new Date().toISOString()} MAIL "${mail.subject}" not sent: ${reason}`);
  }
}
