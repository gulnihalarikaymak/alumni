import { api } from './workspace-ui.js';

// Türkiye's public holidays for the events pages, from GET /api/holidays/:year
// (our API asks Nager.Date and keeps the answer). Each year is fetched once per page.
// When the list cannot be read, no holiday is shown: holidays only add information.
const { t, lang } = window.i18n; // interface language, see i18n.js
const years = new Map(); // year → Promise<Map<"yyyy-mm-dd", holiday>>

function holidaysOf(year) {
  if (!years.has(year)) {
    years.set(year, api('/holidays/' + year)
      .then(answer => new Map(answer.holidays.map(holiday => [holiday.date, holiday])))
      .catch(() => new Map()));
  }
  return years.get(year);
}

// The holiday on a day ("2027-10-29"), or null
export async function holidayOnDay(day) {
  return (await holidaysOf(Number(day.slice(0, 4)))).get(day) ?? null;
}

// The holiday on the İstanbul day of a moment (an event's startsAt), or null
export function holidayOn(iso) {
  // en-CA writes dates as yyyy-mm-dd, whatever the page language
  return holidayOnDay(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(iso)));
}

// "Kurban Bayramı 2. Gün (tahmini tarih)" in Turkish, "Eid al-Adha Second Day (estimated date)" in English
export function holidayName(holiday) {
  return (lang === 'tr' ? holiday.localName : holiday.name) + (holiday.tentative ? ' (' + t('estimated date') + ')' : '');
}
