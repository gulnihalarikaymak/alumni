import { card, date, details, el, link } from './workspace-ui.js';

const { t } = window.i18n; // interface language, see i18n.js
const endpoint = '/health?format=json';

// GET /api/health answers 503 with a JSON body when the database is down, so the
// body is read either way; null only when the server cannot be reached at all.
async function check() {
  try {
    const response = await fetch('/api' + endpoint, { headers: { Accept: 'application/json' }, cache: 'no-store' });
    return await response.json();
  } catch {
    return null;
  }
}

export async function healthPage() {
  const payload = await check();
  const status = el('span', { class: 'badge ACTIVE', id: 'service-status', role: 'status' });
  const checked = el('span', {});
  const json = el('pre', { class: 'health-json', id: 'json' });
  const fields = details([]);
  function update(data) {
    if (!data) {
      status.className = 'badge REJECTED';
      status.textContent = t('Unavailable');
      return;
    }
    fields.replaceChildren(...details([
      [t('Service'), data.service], [t('Database'), data.database], [t('Version'), data.version],
      [t('Uptime'), data.uptimeSeconds + ' s'], [t('Environment'), data.environment]
    ]).childNodes);
    status.className = 'badge ' + (data.status === 'ok' ? 'ACTIVE' : 'REJECTED');
    const label = data.status === 'ok' ? data.status : t('Unavailable');
    if (status.textContent !== label) status.textContent = label;
    checked.replaceChildren(date(data.timestamp));
    json.textContent = JSON.stringify(data, null, 2);
  }
  update(payload);
  // Schedule the next check after the previous request settles so slow responses cannot overlap.
  let timer;
  let stopped = false;
  let pending = false;
  async function refresh() {
    if (pending || stopped) return;
    pending = true;
    if (!document.hidden) {
      update(await check());
    }
    pending = false;
    if (!stopped) timer = setTimeout(refresh, 5000);
  }
  timer = setTimeout(refresh, 5000);
  window.addEventListener('pagehide', () => { stopped = true; clearTimeout(timer); });
  window.addEventListener('pageshow', event => {
    if (event.persisted) { stopped = false; refresh(); }
  });
  return el('section', { class: 'narrow' },
    el('header', { class: 'page-head' }, el('div', {}, el('p', { class: 'kicker' }, t('System status')),
      el('h1', {}, t('Service health'))), status),
    card(fields, el('h2', {}, t('JSON response')), json, link('/api' + endpoint, t('Raw JSON')), el('p', { class: 'meta' }, t('Last response') + ' ', checked)));
}
