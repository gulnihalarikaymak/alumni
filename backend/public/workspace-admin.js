import { api, badge, buttonLink, date, el, link, masthead, table } from './workspace-ui.js';

// The admin panel at /admin (task 5). Its data comes from GET /api/admin/summary
// and GET /api/users; it changes users with PATCH and DELETE /api/users/:id,
// and sends a test e-mail with POST /api/admin/mail-test.
// The auth middleware lets only ADMIN users use those routes, so anyone else
// gets a 403 from the API and sees "Only admins can open this page".
const { t } = window.i18n; // interface language, see i18n.js
const roles = ['ADMIN', 'STAFF', 'ALUMNI', 'STUDENT'];
const statuses = ['PENDING', 'ACTIVE', 'REJECTED', 'SUSPENDED'];

// Shows an API error (for example "You cannot delete your own account") above the page.
function showError(error) {
  const notice = document.querySelector('#action-error');
  notice.textContent = error.message;
  notice.hidden = false;
  notice.focus();
}

// Runs one change and reloads the panel, so every count and table is up to date.
async function change(button, path, method, data) {
  button.disabled = true;
  try {
    await api(path, method, data);
    location.reload();
  } catch (error) {
    showError(error);
    button.disabled = false;
  }
}

function smallButton(label, style, onClick) {
  const button = el('button', { class: 'btn small ' + style, type: 'button' }, label);
  button.addEventListener('click', () => onClick(button));
  return button;
}

const applicationStatuses = ['SUBMITTED', 'REVIEWED', 'ACCEPTED', 'REJECTED'];
const number = n => new Intl.NumberFormat(window.i18n.locale).format(n);
const percent = share => new Intl.NumberFormat(window.i18n.locale, { style: 'percent' }).format(share);

// The key figures: one tile each, what it counts, the number, then a short note
function stats(summary) {
  const s = summary.stats;
  const items = [
    [t('Users'), summary.users.total, t('{n} waiting for approval', { n: summary.users.byStatus.PENDING }), '/users'],
    [t('Announcements'), summary.announcements, t('{n} in the last 30 days', { n: s.announcements.last30Days }), '/announcements'],
    [t('Upcoming events'), s.events.upcoming, t('{n} events in all', { n: s.events.total }), '/events'],
    [t('Open job postings'), s.jobPostings.open, t('{n} past the deadline', { n: s.jobPostings.closed }), '/job-postings'],
    [t('Applications'), summary.jobApplications, t('{n} not reviewed yet', { n: s.jobApplications.byStatus.SUBMITTED }), '/job-applications']
  ];
  return el('div', { class: 'stats' }, items.map(([label, value, note, href]) =>
    el('a', { class: 'stat', href }, el('span', { class: 'stat-label' }, label),
      el('span', { class: 'stat-value' }, number(value)), el('span', { class: 'stat-note' }, note))));
}

// One row of a bar list: the name, a bar as long as value / max, and the figure at its tip.
// The figure is text beside the bar, so the bar itself is hidden from screen readers.
function barRow(name, value, max, figure) {
  const width = max ? Math.max(value / max * 100, value ? 2 : 0) : 0;
  return el('li', { class: 'bar-row' }, el('span', { class: 'bar-name' }, name),
    el('span', { class: 'bar-track', 'aria-hidden': 'true' }, el('span', { class: 'bar-fill', style: 'width: ' + width + '%' })),
    el('span', { class: 'bar-figure' }, figure));
}

// Upcoming events: how full each one is. A meter per event; "Full" and "Almost full" are
// also written out, so the state never depends on colour alone.
function eventsCard(events) {
  const when = iso => new Intl.DateTimeFormat(window.i18n.locale,
    { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(iso));
  const rows = events.next.map(event => {
    const name = el('span', { class: 'bar-name' }, link('/events/' + event.id, event.title), el('span', { class: 'bar-when' }, when(event.startsAt)));
    if (event.capacity === null) {
      return el('li', { class: 'bar-row' }, name, el('span', { class: 'bar-track empty', 'aria-hidden': 'true' }),
        el('span', { class: 'bar-figure' }, t('{n} registered · no limit', { n: number(event.registrations) })));
    }
    const share = Math.min(event.registrations / event.capacity, 1);
    const level = share >= 1 ? 'full' : share >= 0.9 ? 'almost' : '';
    const state = level === 'full' ? ' · ' + t('Full') : level === 'almost' ? ' · ' + t('Almost full') : '';
    return el('li', { class: 'bar-row' + (level ? ' ' + level : '') }, name,
      el('span', { class: 'bar-track', 'aria-hidden': 'true' }, el('span', { class: 'bar-fill', style: 'width: ' + share * 100 + '%' })),
      el('span', { class: 'bar-figure' }, number(event.registrations) + ' / ' + number(event.capacity) + ' · ' + percent(share) + state));
  });
  return el('section', { class: 'card dash-card', 'aria-labelledby': 'events-stats-title' },
    el('h2', { id: 'events-stats-title' }, t('Upcoming events')),
    el('p', { class: 'meta' }, t('{upcoming} upcoming, {past} past · {n} registrations in all',
      { upcoming: events.upcoming, past: events.past, n: number(events.registrations) })),
    rows.length ? el('ol', { class: 'bar-list' }, rows) : el('p', {}, t('No upcoming events.'), ' ', link('/events/create', t('New event'))));
}

// Announcements per month, the last six months, oldest first
function announcementsCard(announcements) {
  const max = Math.max(...announcements.byMonth.map(m => m.count));
  const monthName = key => new Intl.DateTimeFormat(window.i18n.locale, { timeZone: 'UTC', month: 'long', year: 'numeric' })
    .format(new Date(key + '-15T00:00:00Z'));
  return el('section', { class: 'card dash-card', 'aria-labelledby': 'news-stats-title' },
    el('h2', { id: 'news-stats-title' }, t('Announcements per month')),
    el('p', { class: 'meta' }, t('{n} in the last 30 days', { n: announcements.last30Days })),
    el('ol', { class: 'bar-list' }, announcements.byMonth.map(m => barRow(monthName(m.month), m.count, max, number(m.count)))));
}

// Users by role and status: a statistical table with a total for each row and column
function usersMatrixCard(users) {
  const rows = roles.map(role => [badge(role, true), ...statuses.map(status => number(users.byRoleAndStatus[role][status])),
    el('strong', {}, number(users.byRole[role]))]);
  rows.push([el('strong', {}, t('Total')), ...statuses.map(status => el('strong', {}, number(users.byStatus[status]))),
    el('strong', {}, number(users.total))]);
  return el('section', { class: 'card dash-card', 'aria-labelledby': 'users-stats-title' },
    el('h2', { id: 'users-stats-title' }, t('Users by role and status')),
    el('div', { class: 'matrix' }, table(t('Users by role and status'), [t('Role'), ...statuses, t('Total')], rows)));
}

// Job applications by status, each with its share of all applications
function applicationsCard(applications, total) {
  const max = Math.max(...applicationStatuses.map(status => applications.byStatus[status]));
  return el('section', { class: 'card dash-card', 'aria-labelledby': 'apps-stats-title' },
    el('h2', { id: 'apps-stats-title' }, t('Applications by status')),
    el('p', { class: 'meta' }, t('{n} applications in all', { n: number(total) })),
    el('ol', { class: 'bar-list' }, applicationStatuses.map(status => {
      const n = applications.byStatus[status];
      return barRow(badge(status), n, max, number(n) + (total ? ' · ' + percent(n / total) : ''));
    })));
}

function dashboard(summary) {
  return el('div', { class: 'dashboard' },
    eventsCard(summary.stats.events), announcementsCard(summary.stats.announcements),
    usersMatrixCard(summary.users), applicationsCard(summary.stats.jobApplications, summary.jobApplications));
}

function pendingCard(users) {
  const pending = users.filter(user => user.status === 'PENDING');
  const rows = pending.map(user => [
    link('/users/' + user.id, user.email), badge(user.role, true), date(user.createdAt),
    el('div', { class: 'actions' },
      smallButton(t('Approve'), '', button => change(button, '/users/' + user.id, 'PATCH', { status: 'ACTIVE' })),
      smallButton(t('Reject'), 'danger', button => change(button, '/users/' + user.id, 'PATCH', { status: 'REJECTED' })))
  ]);
  return el('section', { class: 'card', id: 'pending', 'aria-labelledby': 'pending-title' },
    el('h2', { id: 'pending-title' }, t('Waiting for approval')),
    pending.length
      ? table(t('Waiting for approval'), [t('E-mail'), t('Role'), t('Created'), t('Actions')], rows)
      : el('p', { class: 'meta' }, t('No accounts are waiting for approval.')));
}

function contentCard() {
  return el('section', { class: 'card', 'aria-labelledby': 'content-title' },
    el('h2', { id: 'content-title' }, t('Manage content')),
    el('div', { class: 'form-actions' },
      buttonLink('/announcements/create', t('New announcement')), buttonLink('/job-postings/create', t('New job posting'), true),
      link('/announcements', t('Manage announcements')), link('/job-postings', t('Manage job postings')),
      link('/job-applications', t('Review applications'))));
}

// The mail test (week 10): POST /api/admin/mail-test sends one e-mail through
// Mailtrap. The answer says whether it was sent; a 400 (bad address) shows as an error.
function mailTestCard(me) {
  const result = el('p', { role: 'status', hidden: true });
  const errorBox = el('p', { class: 'form-error', role: 'alert', hidden: true, tabindex: '-1' });
  const submit = el('button', { class: 'btn', type: 'submit' }, t('Send test e-mail'));
  const input = el('input', { name: 'to', type: 'email', autocomplete: 'email', required: true });
  input.value = me.email;
  const formNode = el('form', { class: 'stack' }, errorBox,
    el('label', {}, t('Send to'), input),
    el('div', { class: 'form-actions' }, submit),
    result);

  formNode.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    formNode.setAttribute('aria-busy', 'true');
    errorBox.hidden = true;
    result.hidden = true;
    try {
      const answer = await api('/admin/mail-test', 'POST', { to: input.value });
      result.className = answer.sent ? 'notice ok' : 'notice';
      // Sent: our own (translated) text. Not sent: the API's reason, like other API errors.
      result.textContent = answer.sent
        ? t('Sent to {email}. Open your Mailtrap sandbox to read it.', { email: answer.to })
        : answer.message;
      result.hidden = false;
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      errorBox.focus();
    }
    submit.disabled = false;
    formNode.removeAttribute('aria-busy');
  });

  return el('section', { class: 'card', id: 'mail-test', 'aria-labelledby': 'mail-test-title' },
    el('h2', { id: 'mail-test-title' }, t('Mail test')),
    el('p', { class: 'meta' }, t('Sends one e-mail through Mailtrap. It lands in the Mailtrap sandbox, never at a real address.')),
    formNode);
}

function select(name, value, choices, label, disabled) {
  const node = el('select', { name, 'aria-label': label, disabled }, choices.map(choice => el('option', { value: choice }, choice)));
  node.value = value;
  return node;
}

// Every user with a role and a status control. The admin's own row is read-only:
// the API refuses to let an admin lock themselves out (UsersService).
function usersCard(users, me) {
  const rows = users.map(user => {
    const self = user.id === me.id;
    const role = select('role', user.role, roles, t('Role for {email}', { email: user.email }), self);
    const status = select('status', user.status, statuses, t('Status for {email}', { email: user.email }), self);
    const actions = self
      ? badge(t('You'), true)
      : el('div', { class: 'actions' },
          smallButton(t('Save'), 'quiet', button => change(button, '/users/' + user.id, 'PATCH', { role: role.value, status: status.value })),
          smallButton(t('Delete'), 'danger', button => {
            if (window.confirm(t('Delete {email} and their applications?', { email: user.email }))) change(button, '/users/' + user.id, 'DELETE');
          }));
    return [user.id, link('/users/' + user.id, user.email), role, status, actions];
  });
  return el('section', { class: 'admin-users', 'aria-labelledby': 'users-title' },
    el('h2', { id: 'users-title' }, t('All users')),
    table(t('All users'), [t('ID'), t('E-mail'), t('Role'), t('Status'), t('Actions')], rows));
}

function forbidden(user) {
  return el('section', { class: 'card narrow stack' },
    el('h1', {}, t('Only admins can open this page')),
    el('p', {}, t('Your account is {role}. Ask an admin to give you the ADMIN role.', { role: user.role })),
    el('div', {}, buttonLink('/platform', t('Enter the workspace'))));
}

export async function adminPage() {
  const { user } = await api('/auth/me');
  let summary;
  let users;
  try {
    [summary, users] = await Promise.all([api('/admin/summary'), api('/users')]);
  } catch (error) {
    if (error.status === 403) return forbidden(user);
    throw error;
  }
  return [
    masthead('monument', t('Admin panel'), t('Logged in as {email}', { email: user.email }) + ' · ' +
      t('Approve accounts, assign roles and manage the records.')),
    stats(summary),
    dashboard(summary),
    pendingCard(users),
    contentCard(),
    mailTestCard(user),
    usersCard(users, user)
  ];
}
