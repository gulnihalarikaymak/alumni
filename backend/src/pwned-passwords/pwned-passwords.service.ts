import { Injectable, Logger } from '@nestjs/common';
import { createHash } from 'crypto';
import { writeErrorLog } from '../common/error-log';

// Have I Been Pwned's Pwned Passwords: a free list of passwords that appeared in
// data breaches. No account and no key are needed.
const RANGE_URL = 'https://api.pwnedpasswords.com/range/';
const TIMEOUT_MS = 3000;

// The message a feature service puts in its 400.
export const breachedPasswordMessage = (times: number): string =>
  `This password has appeared in data breaches ${times.toLocaleString('en')} times. Choose another password.`;

// The only code that knows the Pwned Passwords service (README: Outside services).
// The password never leaves the server: we send only the first 5 characters of its
// SHA-1 hash, get back every leaked hash that starts with them (hundreds) and look
// for ours here ("k-anonymity"). The service cannot tell which password we checked.
@Injectable()
export class PwnedPasswordsService {
  private readonly logger = new Logger('PwnedPasswords');
  // PWNED_PASSWORDS_CHECK=false turns the check off, for example without internet.
  private readonly enabled = process.env.PWNED_PASSWORDS_CHECK?.trim().toLowerCase() !== 'false';

  // How many times the password appeared in breaches: 0 = not found.
  // null = we could not ask (check off, service down or slow). The sign-up then
  // goes on: a missing outside service must not stop people from registering.
  async timesSeen(password: string): Promise<number | null> {
    if (!this.enabled) return null;

    const hash = createHash('sha1').update(password).digest('hex').toUpperCase();
    const prefix = hash.slice(0, 5);
    const suffix = hash.slice(5);

    try {
      const response = await fetch(RANGE_URL + prefix, {
        headers: {
          'User-Agent': 'ats-backend',
          // Padding: the answer always has a similar size, so even its length
          // tells someone watching the network nothing.
          'Add-Padding': 'true',
        },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) return this.fail(`Pwned Passwords answered ${response.status}`);

      // One line per leaked hash: "<35 more hex characters>:<times seen>".
      // Padding lines have a count of 0.
      for (const line of (await response.text()).split('\n')) {
        const [lineSuffix, count] = line.trim().split(':');
        if (lineSuffix === suffix) return Number(count) || 0;
      }
      return 0;
    } catch (error) {
      return this.fail((error as Error).message); // network error or timeout
    }
  }

  private fail(reason: string): null {
    this.logger.error(`Password not checked: ${reason}`);
    writeErrorLog(`${new Date().toISOString()} PWNED-PASSWORDS password not checked: ${reason}`);
    return null;
  }
}
