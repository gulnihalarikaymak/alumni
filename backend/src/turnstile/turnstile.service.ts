import { Injectable, Logger } from '@nestjs/common';
import { writeErrorLog } from '../common/error-log';

// Cloudflare Turnstile: a free "are you a human?" check, usually without a puzzle.
// The browser gets a one-time token from Cloudflare's widget; the server asks
// Cloudflare whether that token is real (siteverify) before it runs the form.
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const TIMEOUT_MS = 3000;

// passed: Cloudflare said yes. failed: no token, or Cloudflare said no.
// unchecked: Cloudflare could not be asked; the form goes on (see verify()).
// off: no TURNSTILE_SECRET_KEY, the check is turned off.
export type TurnstileResult = 'passed' | 'failed' | 'unchecked' | 'off';

// The only code that knows Turnstile (README: Outside services). Keys come from
// .env; docker-compose.yml defaults to Cloudflare's public test keys, which always
// pass, so the check works on a fresh `docker compose up` without an account.
@Injectable()
export class TurnstileService {
  private readonly logger = new Logger('Turnstile');
  private readonly secretKey = process.env.TURNSTILE_SECRET_KEY?.trim();
  readonly siteKey = (this.secretKey && process.env.TURNSTILE_SITE_KEY?.trim()) || null;

  async verify(token: string | undefined): Promise<TurnstileResult> {
    if (!this.secretKey || !this.siteKey) return 'off';
    if (!token) return 'failed';

    try {
      const response = await fetch(SITEVERIFY_URL, {
        method: 'POST',
        // Only the secret and the token: no IP address or form data leaves the server.
        body: new URLSearchParams({ secret: this.secretKey, response: token }),
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) return this.unchecked(`Cloudflare answered ${response.status}`);

      const result = (await response.json()) as { success?: boolean; 'error-codes'?: string[] };
      if (result.success) return 'passed';
      // For example "invalid-input-response" (a fake token) or "timeout-or-duplicate" (used twice)
      this.logger.warn(`Check failed: ${(result['error-codes'] ?? []).join(', ') || 'no reason given'}`);
      return 'failed';
    } catch (error) {
      return this.unchecked((error as Error).message); // network error or timeout
    }
  }

  // Fail open, like the other outside services: when Cloudflare cannot be reached,
  // people can still sign up. The terminal and logs/error.logs say so.
  private unchecked(reason: string): TurnstileResult {
    this.logger.error(`Token not checked: ${reason}`);
    writeErrorLog(`${new Date().toISOString()} TURNSTILE token not checked: ${reason}`);
    return 'unchecked';
  }
}
