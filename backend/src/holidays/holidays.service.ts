import { Injectable, Logger } from '@nestjs/common';
import { writeErrorLog } from '../common/error-log';

// Nager.Date: a free list of public holidays per country and year. No account, no key.
// https://date.nager.at/api/v3/PublicHolidays/2027/TR
const NAGER_URL = 'https://date.nager.at/api/v3/PublicHolidays/';
const COUNTRY = 'TR';
const TIMEOUT_MS = 3000;
const KEEP_MS = 12 * 60 * 60 * 1000; // a year's list rarely changes: ask again after 12 hours

export interface Holiday {
  date: string; // "2027-10-29"
  localName: string; // "Cumhuriyet Bayramı"
  name: string; // "Republic Day"
  tentative: boolean; // religious holidays follow the moon; Nager marks their dates as estimates
}

// What Nager.Date sends for one holiday (only the fields we use)
interface NagerHoliday {
  date: string;
  localName: string;
  name: string;
}

// The only code that knows Nager.Date (README: Outside services). It keeps each
// year's list in memory, so the events pages do not ask Nager on every request.
@Injectable()
export class HolidaysService {
  private readonly logger = new Logger('Holidays');
  private readonly cache = new Map<number, { at: number; holidays: Holiday[] }>();

  // The year's Turkish public holidays, or null when Nager.Date cannot be reached.
  // null is not an error for the caller: the events pages simply show no holidays.
  async forYear(year: number): Promise<Holiday[] | null> {
    const kept = this.cache.get(year);
    if (kept && Date.now() - kept.at < KEEP_MS) return kept.holidays;

    try {
      const response = await fetch(`${NAGER_URL}${year}/${COUNTRY}`, {
        headers: { Accept: 'application/json', 'User-Agent': 'ats-backend' },
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (!response.ok) return this.fail(year, `Nager.Date answered ${response.status}`);

      const holidays = ((await response.json()) as NagerHoliday[]).map(toHoliday);
      this.cache.set(year, { at: Date.now(), holidays });
      return holidays;
    } catch (error) {
      return this.fail(year, (error as Error).message); // network error, timeout or bad JSON
    }
  }

  // Fail open, like the other outside services: no holidays, a line on the terminal
  // and in logs/error.logs. A failed answer is not kept, so the next request tries again.
  private fail(year: number, reason: string): null {
    this.logger.error(`Holidays for ${year} not loaded: ${reason}`);
    writeErrorLog(`${new Date().toISOString()} HOLIDAYS ${year} not loaded: ${reason}`);
    return null;
  }
}

// "Kurban Bayramı 2. Gün (Tentative Date)" → localName "Kurban Bayramı 2. Gün", tentative true
function toHoliday(h: NagerHoliday): Holiday {
  const tentative = /\(tentative date\)/i.test(h.localName) || /\(tentative date\)/i.test(h.name);
  const clean = (text: string) => text.replace(/\s*\(tentative date\)/i, '').trim();
  return { date: h.date, localName: clean(h.localName), name: clean(h.name), tentative };
}
