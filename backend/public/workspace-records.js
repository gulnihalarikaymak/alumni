import { actions, api, back, badge, buttonLink, canChange, card, currentUser, dataLink, date, deleteButton, details,
  el, empty, field, form, heading, link, masthead, table } from './workspace-ui.js';
import { holidayName, holidayOn, holidayOnDay } from './holidays.js';

const { t, count } = window.i18n; // interface language, see i18n.js
const roles = ['ADMIN', 'STAFF', 'ALUMNI', 'STUDENT'];
const statuses = ['PENDING', 'ACTIVE', 'REJECTED', 'SUSPENDED'];
// Every label is a whole sentence, so it can be translated (Turkish word order differs).
// The campus place shown above each list (masthead in workspace-ui.js)
const placeFor = { users: 'monument', announcements: 'gate', 'job-postings': 'library', events: 'garden' };

const resources = {
  users: {
    title: 'Users', one: 'user', many: 'users', create: 'New user', edit: 'Edit user #{id}',
    back: 'Back to the user', all: 'All users', none: 'No users yet.'
  },
  announcements: {
    title: 'Announcements', one: 'announcement', many: 'announcements', create: 'New announcement',
    edit: 'Edit announcement #{id}', back: 'Back to the announcement', all: 'All announcements', none: 'No announcements yet.'
  },
  'job-postings': {
    title: 'Job postings', one: 'job posting', many: 'job postings', create: 'New job posting',
    edit: 'Edit job posting #{id}', back: 'Back to the job posting', all: 'All job postings', none: 'No job postings yet.'
  },
  events: {
    title: 'Events', one: 'event', many: 'events', create: 'New event',
    edit: 'Edit event #{id}', back: 'Back to the event', all: 'All events', none: 'No events yet.'
  }
};

// The buttons under a record, for this user only: a visitor sees none, the Applications
// link needs a login, Edit and Delete need canChange (only an ADMIN for users).
function recordActions(type, id, user, detail = false) {
  const base = '/' + type;
  const path = base + '/' + id;
  let prompt = 'Delete this announcement?';
  if (type === 'users') prompt = 'Delete this user and their applications?';
  if (type === 'job-postings') prompt = 'Delete this job posting and its applications?';
  if (type === 'events') prompt = 'Delete this event and its registrations?';
  const applications = type === 'job-postings' && user
    ? link(path + '/applications', t('Applications'), detail ? 'btn' : undefined) : null;
  if (!canChange(user, type)) return applications ? actions(applications) : null;
  return actions(applications,
    link(path + '/edit', t('Edit'), detail ? 'btn quiet' : undefined), deleteButton(path, base, t(prompt)));
}

// A job posting's work and employment type: the API sends a code, the page shows a word
const jobTypes = {
  ONSITE: 'On-site', HYBRID: 'Hybrid', REMOTE: 'Remote',
  FULL_TIME: 'Full-time', PART_TIME: 'Part-time', INTERNSHIP: 'Internship', CONTRACT: 'Contract'
};
const jobType = code => t(jobTypes[code] ?? code);
const jobBadge = code => el('span', { class: 'badge role' }, jobType(code));
const jobChoices = codes => codes.map(code => [code, jobType(code)]);

function userRows(records, user) {
  const editable = canChange(user, 'users'); // the Actions column only for an ADMIN
  const labels = ['ID', 'E-mail', 'Role', 'Status', 'Created'].concat(editable ? ['Actions'] : []).map(label => t(label));
  return table(t('User records'), labels, records.map(record => [
    record.id, el('div', { class: 'person' }, el('span', { class: 'initial', 'aria-hidden': 'true' }, record.email.charAt(0).toUpperCase()),
      link('/users/' + record.id, record.email)),
    badge(record.role, true), badge(record.status), date(record.createdAt)
  ].concat(editable ? [recordActions('users', record.id, user)] : [])));
}

// "Unlimited" or "50 seats" for an event's capacity
const seats = capacity => capacity === null ? t('No seat limit') : t('{n} seats', { n: capacity });
// "12 / 80 registered", or "12 registered · no seat limit"
const places = event => event.capacity === null
  ? t('{n} registered · no seat limit', { n: event.registrationCount })
  : t('{n} / {cap} registered', { n: event.registrationCount, cap: event.capacity });
const isFull = event => event.capacity !== null && event.registrationCount >= event.capacity;
const isPast = event => new Date(event.startsAt).getTime() <= Date.now();

// One part of an event's date in İstanbul time, in the page's language: day, month, weekday or time.
const inIstanbul = (iso, options) =>
  new Intl.DateTimeFormat(window.i18n.locale, { timeZone: 'Europe/Istanbul', ...options }).format(new Date(iso));

// A calendar-style tile: the day large, the month, then the weekday and time.
// Screen readers get the whole date once, from the hidden <time>.
function dateTile(iso, large = false) {
  return el('div', { class: 'date-tile' + (large ? ' large' : '') },
    el('span', { class: 'date-tile-day', 'aria-hidden': 'true' }, inIstanbul(iso, { day: 'numeric' })),
    el('span', { class: 'date-tile-month', 'aria-hidden': 'true' }, inIstanbul(iso, { month: 'short' })),
    el('span', { class: 'date-tile-time', 'aria-hidden': 'true' },
      inIstanbul(iso, { weekday: 'short' }) + ' ' + inIstanbul(iso, { hour: '2-digit', minute: '2-digit' })),
    el('time', { class: 'sr-only', datetime: iso }, inIstanbul(iso, { dateStyle: 'full', timeStyle: 'short' })));
}

// "today", "tomorrow", "in 12 days" (Turkish: "bugün", "yarın", "12 gün sonra"), counted in İstanbul calendar days
function countdown(iso) {
  // "2030-05-20": the en-CA format is always year-month-day, whatever the page language
  const dayKey = value => new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Istanbul' }).format(new Date(value));
  const days = Math.round((Date.parse(dayKey(iso)) - Date.parse(dayKey(Date.now()))) / 86_400_000);
  return new Intl.RelativeTimeFormat(window.i18n.locale, { numeric: 'auto' }).format(days, 'day');
}

// Announcements: "3 days ago", "yesterday" (Turkish: "3 gün önce", "dün"), in the largest fitting unit
function ago(iso) {
  const seconds = Math.round((Date.parse(iso) - Date.now()) / 1000);
  const units = [['year', 31_536_000], ['month', 2_592_000], ['day', 86_400], ['hour', 3_600], ['minute', 60]];
  const [unit, size] = units.find(([, length]) => Math.abs(seconds) >= length) ?? ['second', 1];
  return new Intl.RelativeTimeFormat(window.i18n.locale, { numeric: 'auto' }).format(Math.round(seconds / size), unit);
}
const isNew = iso => Date.now() - Date.parse(iso) < 7 * 86_400_000; // published in the last 7 days
// About 200 words a minute, at least one minute
const readingTime = text => t('{n} min read', { n: Math.max(1, Math.round(text.trim().split(/\s+/).length / 200)) });
const preview = (text, length) => text.length > length ? text.slice(0, length).trimEnd() + '…' : text;

// The date line of a news item: "2 ARA 2026" in small capitals, read once by screen readers
function dateline(iso) {
  return el('time', { class: 'dateline', datetime: iso },
    new Intl.DateTimeFormat(window.i18n.locale, { timeZone: 'Europe/Istanbul', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(iso)));
}

// "3 gün önce · 1 dk okuma · Yeni"
function newsMeta(record) {
  return el('p', { class: 'news-meta' }, ago(record.createdAt), ' · ', readingTime(record.content),
    isNew(record.createdAt) ? [' ', el('span', { class: 'badge countdown' }, t('New'))] : null);
}

// The newest announcement, as a large lead story above the list
function leadStory(record, user) {
  const path = '/announcements/' + record.id;
  return el('article', { class: 'news-lead', 'aria-labelledby': 'lead-title' },
    el('p', { class: 'kicker' }, t('Latest announcement')),
    el('h2', { id: 'lead-title' }, link(path, record.title)),
    el('div', { class: 'news-lead-meta' }, dateline(record.createdAt), newsMeta(record)),
    el('p', { class: 'news-lead-text' }, preview(record.content, 320)),
    el('div', { class: 'form-actions' }, link(path, t('Read more'), 'read-more'), recordActions('announcements', record.id, user)));
}

// Beside the announcements: the next three events, each with its date tile and countdown
function upcomingEvents(events) {
  const next = events.filter(event => !isPast(event)).slice(0, 3); // the API lists the soonest first
  return el('aside', { class: 'card upcoming', 'aria-labelledby': 'upcoming-title' },
    el('h2', { id: 'upcoming-title' }, t('Upcoming events')),
    next.length
      ? el('ol', { class: 'upcoming-list' }, next.map(event => el('li', {}, dateTile(event.startsAt),
        el('div', {}, el('h3', {}, link('/events/' + event.id, event.title)),
          el('span', { class: 'badge countdown' }, countdown(event.startsAt))))))
      : el('p', { class: 'meta' }, t('No upcoming events.')),
    link('/events', t('All events'), 'read-more'));
}

function entries(type, records, user, holidays = new Map()) {
  return el('ol', { class: 'entries' }, records.map(record => {
    const title = el('h3', {}, link('/' + type + '/' + record.id, record.title));
    if (type === 'events') {
      const past = isPast(record);
      return el('li', { class: 'event-entry' + (past ? ' event-past' : '') },
        dateTile(record.startsAt),
        el('div', { class: 'event-body' }, title,
          el('p', {}, [record.location, places(record)].filter(Boolean).join(' · ')),
          el('div', { class: 'tags' }, past ? badge(t('Past event'), true) : el('span', { class: 'badge countdown' }, countdown(record.startsAt)),
            !past && isFull(record) ? badge(t('Full'), true) : null,
            holidays.get(record.id) ? el('span', { class: 'badge holiday' }, t('Public holiday') + ': ' + holidayName(holidays.get(record.id))) : null)),
        recordActions(type, record.id, user));
    }
    if (type === 'announcements') {
      return el('li', { class: 'news-entry' }, dateline(record.createdAt),
        el('div', { class: 'news-body' }, title, el('p', {}, preview(record.content, 180)), newsMeta(record)),
        recordActions(type, record.id, user));
    }
    return el('li', {}, title,
      el('p', {}, record.company, record.location ? ' · ' + record.location : '',
        record.deadline ? [' · ' + t('Apply by') + ' ', date(record.deadline, true)] : ' · ' + t('Open until removed')),
      el('div', { class: 'tags' }, jobBadge(record.workType), jobBadge(record.employmentType)), recordActions(type, record.id, user));
  }));
}

export async function listRecords(type) {
  const path = '/' + type;
  const labels = resources[type];
  // the announcements page also shows the upcoming events; without them the news still opens
  const [records, user, events] = await Promise.all([api(path), currentUser(),
    type === 'announcements' ? api('/events').catch(() => []) : []]);
  const total = count(records.length, labels.one, labels.many);
  const create = canChange(user, type) ? buttonLink(path + '/create', t(labels.create)) : null;
  if (type === 'announcements') {
    // the newest as a lead story, the rest as a list, the upcoming events beside them
    const [lead, ...rest] = records;
    const news = records.length
      ? [leadStory(lead, user), ...(rest.length ? [el('h2', { class: 'section-title' }, t('Earlier announcements')), entries(type, rest, user)] : [])]
      : [empty(t(labels.none))];
    return [masthead(placeFor[type], t(labels.title), total + ', ' + t('newest first'), create),
      el('div', { class: 'split news-layout' }, el('div', {}, news), upcomingEvents(events)),
      dataLink(path)];
  }
  if (type === 'events') {
    // upcoming events first (soonest at the top), then the past ones (latest at the top)
    const upcoming = records.filter(event => !isPast(event));
    const past = records.filter(isPast).reverse();
    // which events fall on a public holiday (Nager.Date through /api/holidays), by event id
    const holidays = new Map(await Promise.all(records.map(async event => [event.id, await holidayOn(event.startsAt)])));
    return [masthead(placeFor[type], t(labels.title), total + ', ' + t('upcoming first'), create),
      upcoming.length ? entries(type, upcoming, user, holidays) : empty(t('No upcoming events.')),
      // spread, not nested: the page flattens only one level of this list
      ...(past.length ? [el('h2', { class: 'section-title' }, t('Past events')), entries(type, past, user, holidays)] : []),
      dataLink(path)];
  }
  return [masthead(placeFor[type], t(labels.title), total + (type === 'users' ? '' : ', ' + t('newest first')), create),
    records.length ? (type === 'users' ? userRows(records, user) : entries(type, records, user)) : empty(t(labels.none)),
    dataLink(path)];
}

function jobFields(record) {
  return [
    field(t('Title'), 'title', record.title, { required: true, maxlength: 120 }),
    field(t('Company'), 'company', record.company, { required: true }),
    field(t('City (optional)'), 'location', record.location),
    field(t('Work type'), 'workType', record.workType, { required: true, choices: jobChoices(['ONSITE', 'HYBRID', 'REMOTE']) }),
    field(t('Employment type'), 'employmentType', record.employmentType,
      { required: true, choices: jobChoices(['FULL_TIME', 'PART_TIME', 'INTERNSHIP', 'CONTRACT']) }),
    field(t('Description (optional)'), 'description', record.description, { multiline: true }),
    field(t('Apply link (optional)'), 'applyUrl', record.applyUrl, { placeholder: 'https://example.com/careers' }),
    field(t('Deadline (optional)'), 'deadline', record.deadline, { type: 'date' })
  ];
}

// The form's date-time field shows İstanbul time (UTC+3 all year): 2027-03-15T11:00:00Z → 2027-03-15T14:00
const istanbulInput = iso => iso ? new Date(Date.parse(iso) + 3 * 60 * 60 * 1000).toISOString().slice(0, 16) : '';

// Under the date field: a note when the chosen day is a public holiday. It only informs;
// the event can still be saved (the field is İstanbul time, so its first 10 characters are the day).
function holidayNote(startsField) {
  const input = startsField.querySelector('input');
  const note = el('p', { class: 'notice holiday-note', role: 'status', hidden: true });
  const check = async () => {
    const holiday = input.value ? await holidayOnDay(input.value.slice(0, 10)) : null;
    note.textContent = holiday ? t('This date is a public holiday: {name}. You can still save the event.', { name: holidayName(holiday) }) : '';
    note.hidden = !holiday;
  };
  input.addEventListener('change', check);
  check(); // an event being edited may already be on a holiday
  return note;
}

function eventFields(record) {
  const starts = field(t('Starts at (İstanbul time)'), 'startsAt', istanbulInput(record.startsAt), { type: 'datetime-local', required: true });
  return [
    field(t('Title'), 'title', record.title, { required: true, maxlength: 120 }),
    starts, holidayNote(starts),
    field(t('Place (optional)'), 'location', record.location, { maxlength: 120 }),
    field(t('Seats (optional)'), 'capacity', record.capacity ?? '', { type: 'number', min: 1, max: 100000, step: 1, inputmode: 'numeric' }),
    field(t('Description (optional)'), 'description', record.description, { multiline: true, maxlength: 2000 })
  ];
}

export async function editRecord(type, id) {
  const labels = resources[type];
  const base = '/' + type;
  const path = id ? base + '/' + id : base;
  const record = id ? await api(path) : {};
  let fields;
  let hint;
  if (type === 'events') {
    fields = eventFields(record);
    hint = t('Leave the seats empty for no limit. A new or moved event must start in the future.');
  } else if (type === 'job-postings') {
    fields = jobFields(record);
    hint = t('Leave the deadline empty to keep the posting open until it is removed.');
  } else if (type === 'announcements') {
    fields = [field(t('Title'), 'title', record.title, { required: true, maxlength: 120 }),
      field(t('Content'), 'content', record.content, { multiline: true, required: true, maxlength: 2000 })];
    hint = t('Use up to 120 characters for the title and 2,000 for the content.');
  } else {
    fields = [field(t('E-mail'), 'email', record.email, { type: 'email', required: true }),
      field(t('Role'), 'role', record.role, { choices: roles, required: true })];
    if (id) fields.push(field(t('Status'), 'status', record.status, { choices: statuses, required: true }));
    else hint = t('New users start with pending status.');
  }
  const label = id ? t(labels.edit, { id }) : t(labels.create);
  return el('div', { class: 'narrow' }, back(path, t(id ? labels.back : labels.all)),
    heading(label, hint), card(form({
      path, method: id ? 'PUT' : 'POST', fields, submit: t(id ? 'Save changes' : (type === 'users' ? 'Create' : 'Publish')),
      cancel: path, onSaved: saved => base + '/' + saved.id
    })));
}

function userDetails(user, path, viewer) {
  return [heading(user.email, t('User #{id}', { id: user.id }), recordActions('users', user.id, viewer, true)),
    el('div', { class: 'split' },
      card(el('h2', {}, t('Details')), details([
        [t('ID'), user.id], [t('E-mail'), user.email], [t('Role'), badge(user.role, true)],
        [t('Status'), badge(user.status)], [t('Created'), date(user.createdAt)]
      ])),
      // only an ADMIN may change a user, so only an ADMIN gets the status form
      canChange(viewer, 'users') ? card(el('h2', {}, t('Change status')), form({ path, method: 'PATCH',
        fields: [field(t('Status'), 'status', user.status, { choices: statuses, required: true })],
        submit: t('Save status'), onSaved: () => path })) : null)];
}

function applyLink(job, path) {
  if (job.applyUrl) {
    try {
      const url = new URL(job.applyUrl);
      if (['http:', 'https:', 'mailto:'].includes(url.protocol)) {
        return el('a', { href: url.href, rel: 'noopener noreferrer' }, job.applyUrl);
      }
    } catch { /* Older records can contain an incomplete address. */ }
  }
  return link(path + '/applications', t('Apply in ATS'));
}

// The registration card: register, or cancel one's own registration. The API takes the
// user from the login, so the buttons send no body. After a change the page reloads,
// so the seat count is fresh (someone else may have taken a seat meanwhile).
async function registrationCard(event, viewer) {
  const path = '/events/' + event.id + '/registrations';
  const errorBox = el('p', { class: 'form-error', role: 'alert', hidden: true, tabindex: '-1' });
  const body = [];
  const button = (label, style, method, prompt) => {
    const node = el('button', { class: 'btn ' + style, type: 'button' }, label);
    node.addEventListener('click', async () => {
      if (prompt && !window.confirm(prompt)) return;
      node.disabled = true;
      errorBox.hidden = true;
      try {
        await api(method === 'POST' ? path : path + '/me', method);
        location.reload();
      } catch (error) {
        errorBox.textContent = error.message;
        errorBox.hidden = false;
        errorBox.focus();
        node.disabled = false;
      }
    });
    return node;
  };

  if (isPast(event)) {
    body.push(el('p', {}, t('This event has ended.')));
  } else if (!viewer) {
    body.push(el('p', {}, t('Log in to register for this event.')),
      el('div', { class: 'form-actions' }, link('/login?next=' + encodeURIComponent(location.pathname), t('Log in'), 'btn')));
  } else {
    let mine = null;
    try {
      mine = await api(path + '/me');
    } catch (error) {
      if (error.status !== 404) throw error; // 404 = not registered
    }
    if (mine) {
      body.push(el('p', { class: 'registered' }, t('You are registered.'), ' ', el('span', { class: 'meta' }, '(', date(mine.createdAt), ')')),
        el('div', { class: 'form-actions' },
          button(t('Cancel my registration'), 'danger', 'DELETE', t('Cancel your registration for this event?'))));
    } else if (isFull(event)) {
      body.push(el('p', {}, t('This event is full.')));
    } else {
      const left = event.capacity === null ? t('No seat limit') : t('{n} seats left', { n: event.capacity - event.registrationCount });
      body.push(el('p', {}, left), el('div', { class: 'form-actions' }, button(t('Register for this event'), '', 'POST')));
    }
  }
  return card(el('h2', {}, t('Registration')), errorBox, ...body);
}

// Who registered: for STAFF and ADMIN, who organise events (the API itself needs a login)
async function participantsCard(event, viewer) {
  if (!viewer || !['STAFF', 'ADMIN'].includes(viewer.role)) return null;
  const registrations = await api('/events/' + event.id + '/registrations');
  return el('section', { class: 'participants', 'aria-labelledby': 'participants-title' },
    el('h2', { id: 'participants-title', class: 'section-title' }, t('Participants') + ' (' + registrations.length + ')'),
    registrations.length
      ? table(t('Participants'), [t('E-mail'), t('Role'), t('Registered')],
        registrations.map(r => [link('/users/' + r.user.id, r.user.email), badge(r.user.role, true), date(r.createdAt)]))
      : el('p', { class: 'meta' }, t('No one has registered yet.')));
}

async function eventDetails(event, viewer) {
  const subtitle = [event.location, places(event)].filter(Boolean).join(' · ');
  const [registration, participants, holiday] =
    await Promise.all([registrationCard(event, viewer), participantsCard(event, viewer), holidayOn(event.startsAt)]);
  return [el('div', { class: 'event-hero' + (isPast(event) ? ' event-past' : '') }, dateTile(event.startsAt, true),
      heading(event.title, subtitle, recordActions('events', event.id, viewer, true))),
    el('div', { class: 'split' },
      card(el('h2', {}, t('Description')), el('p', { class: 'content' }, event.description || t('No description'))),
      el('div', { class: 'side-stack' },
        card(el('h2', {}, t('Details')), details([
          [t('Starts'), date(event.startsAt)], [t('Place'), event.location || t('Not stated')],
          [t('Seats'), places(event)],
          ...(holiday ? [[t('Public holiday'), el('span', { class: 'badge holiday' }, holidayName(holiday))]] : []),
          [t('Status'), isPast(event) ? badge(t('Past event'), true) : el('span', { class: 'badge countdown' }, countdown(event.startsAt))]
        ])),
        registration)),
    // only for STAFF and ADMIN; the page would write a missing section as the text "null"
    ...(participants ? [participants] : [])];
}

function jobDetails(job, path, viewer) {
  return [heading(job.title, [job.company, job.location].filter(Boolean).join(' · '), recordActions('job-postings', job.id, viewer, true)),
    el('div', { class: 'split' },
      card(el('h2', {}, t('Description')), el('p', { class: 'content' }, job.description || t('No description'))),
      card(el('h2', {}, t('Details')), details([
        [t('Work type'), jobBadge(job.workType)], [t('Employment'), jobBadge(job.employmentType)],
        [t('City'), job.location || t('Not stated')], [t('Deadline'), job.deadline ? date(job.deadline, true) : t('Open until removed')],
        [t('Apply'), applyLink(job, path)], [t('Posted'), date(job.createdAt)]
      ])))];
}

export async function showRecord(type, id) {
  const base = '/' + type;
  const path = base + '/' + id;
  const [record, viewer] = await Promise.all([api(path), currentUser()]);
  const returnLink = back(base, t(resources[type].all));
  if (type === 'users') return [returnLink, ...userDetails(record, path, viewer)];
  if (type === 'job-postings') return [returnLink, ...jobDetails(record, path, viewer)];
  if (type === 'events') return [returnLink, ...(await eventDetails(record, viewer))];
  // An announcement as an article: kicker, title, date line, the text with a drop cap,
  // then up to three other announcements to read next.
  const others = (await api(base).catch(() => [])).filter(other => other.id !== record.id).slice(0, 3);
  return el('div', { class: 'narrow' }, returnLink,
    el('article', { class: 'news-article' },
      el('p', { class: 'kicker' }, t('Announcement')),
      el('h1', {}, record.title),
      el('div', { class: 'news-lead-meta' }, dateline(record.createdAt),
        el('p', { class: 'news-meta' }, ago(record.createdAt), ' · ', readingTime(record.content),
          record.createdAt === record.updatedAt ? null : [' · ' + t('Edited') + ' ', date(record.updatedAt)])),
      el('p', { class: 'content news-text' }, record.content),
      recordActions(type, id, viewer, true)),
    others.length ? el('section', { class: 'news-more', 'aria-labelledby': 'more-title' },
      el('h2', { id: 'more-title' }, t('More announcements')),
      el('ol', { class: 'entries' }, others.map(other => el('li', { class: 'news-entry' }, dateline(other.createdAt),
        el('div', { class: 'news-body' }, el('h3', {}, link(base + '/' + other.id, other.title)), newsMeta(other)))))) : null);
}
