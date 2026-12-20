import { api, back, card, date, deleteButton, el, field, form, heading, link } from './workspace-ui.js';

// An alumnus's own career and education history, on "My account" (/account).
// GET /api/account brings both lists; the forms send JSON to
//   POST /api/account/career-entries        PUT · DELETE …/career-entries/:id
//   POST /api/account/education-entries     PUT · DELETE …/education-entries/:id
// The server only ever changes the logged-in alumnus's own rows (DDD.md 4.18).
// The directory (/directory) shows the current job and the degrees from here.
const { t } = window.i18n; // interface language, see i18n.js

const kinds = {
  career: {
    api: '/account/career-entries', listKey: 'career', anchor: '/account#career',
    create: 'Add a job', edit: 'Edit job', none: 'No jobs yet.',
    hint: 'Leave the end date empty for your current job. Dates cannot be in the future.',
    confirm: 'Delete this job from your history?'
  },
  education: {
    api: '/account/education-entries', listKey: 'education', anchor: '/account#education',
    create: 'Add a degree', edit: 'Edit degree', none: 'No degrees yet.',
    hint: 'For a degree still in progress, enter the year you expect to graduate.',
    confirm: 'Delete this degree from your history?'
  }
};

const actions = (kind, id) => el('div', { class: 'actions' },
  link('/account/' + kind + '/' + id + '/edit', t('Edit')),
  deleteButton(kinds[kind].api + '/' + id, kinds[kind].anchor, t(kinds[kind].confirm)));

// "1 Sep 2021 – present" or "1 Sep 2019 – 31 Aug 2021"
const span = job => [date(job.startDate, true), ' – ', job.endDate ? date(job.endDate, true) : t('present')]; // date() gives <time> nodes
const year = value => value.slice(0, 4);

// The years column of the timeline: "2021 – now" for the current job, "2017 – 2021" otherwise
function years(from, to, current) {
  return el('p', { class: 'years' + (current ? ' current' : '') }, from, to ? el('span', {}, ' – ' + to) : null);
}

// Career, newest first, as a timeline: the current job (no end date) has a filled marker
export function careerCard(jobs) {
  return historyCard('career', t('Career'), jobs.map(job => entry(
    years(year(job.startDate), job.endDate ? year(job.endDate) : t('now'), !job.endDate),
    [el('h3', {}, job.position), el('p', { class: 'where' }, job.company), el('p', { class: 'meta' }, span(job))],
    'career', job.id, !job.endDate)));
}

export function educationCard(degrees) {
  return historyCard('education', t('Education'), degrees.map(degree => entry(
    years(String(degree.graduationYear)),
    [el('h3', {}, degree.degree), el('p', { class: 'where' }, degree.institution)],
    'education', degree.id, false)));
}

function entry(when, body, kind, id, current) {
  return el('li', { class: current ? 'current' : null }, when, el('div', { class: 'entry' }, body), actions(kind, id));
}

function historyCard(kind, title, items) {
  const add = link('/account/' + kind + '/create', t(kinds[kind].create), 'btn quiet small');
  return el('section', { class: 'account-section', id: kind, 'aria-labelledby': kind + '-title' },
    el('div', { class: 'card-head' }, el('h2', { id: kind + '-title' }, title), add),
    items.length ? el('ol', { class: 'timeline' }, items) : el('p', { class: 'meta' }, t(kinds[kind].none)));
}

// /account/career/create, /account/career/:id/edit and the same for education
export async function historyFormPage(kind, id) {
  const info = kinds[kind];
  if (!info) return null;
  const page = await api('/account');
  const entries = page[info.listKey];
  if (!entries) {
    return el('div', { class: 'narrow' }, back('/account', t('Back to my account')),
      heading(t(info.create)), card(el('p', { role: 'alert' }, t('Only alumni keep a career and education history.'))));
  }
  const entry = id ? entries.find(item => String(item.id) === id) : {};
  if (!entry) {
    const error = new Error('not found');
    error.status = 404; // workspace.js sends the visitor to the 404 page
    throw error;
  }
  const fields = kind === 'career'
    ? [field(t('Position'), 'position', entry.position, { required: true, maxlength: 120 }),
        field(t('Company'), 'company', entry.company, { required: true, maxlength: 120 }),
        el('div', { class: 'pair' },
          field(t('Start date'), 'startDate', entry.startDate, { type: 'date', required: true }),
          field(t('End date (empty = current job)'), 'endDate', entry.endDate, { type: 'date' }))]
    : [field(t('Degree'), 'degree', entry.degree, { required: true, maxlength: 120 }),
        field(t('Institution'), 'institution', entry.institution, { required: true, maxlength: 120 }),
        field(t('Graduation year'), 'graduationYear', entry.graduationYear, { type: 'number', required: true, min: 1950, max: new Date().getFullYear() + 6, step: 1 })];
  return el('div', { class: 'narrow' }, back(info.anchor, t('Back to my account')),
    heading(t(id ? info.edit : info.create), t(info.hint)),
    card(form({
      path: info.api + (id ? '/' + id : ''), method: id ? 'PUT' : 'POST', fields,
      submit: t(id ? 'Save changes' : 'Add'), cancel: info.anchor, onSaved: () => info.anchor
    })));
}
