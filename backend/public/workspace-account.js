import { api, badge, buttonLink, date, el, link, masthead, table } from './workspace-ui.js';
import { careerCard, educationCard } from './workspace-history.js';
import { waitingPanel } from './workspace-connections.js';

// "My account" at /account (task 7): a page about the logged-in user only.
// GET /api/account returns { user, alumniProfile, career, education, applications },
// GET /api/connections the requests to connect. The page has two columns:
//   the masthead    → the alumnus's name, class, city and current job (or the role)
//   main column     → requests waiting for an answer, career timeline and education
//                     (ALUMNI, workspace-history.js), my job applications (ALUMNI,
//                     STUDENT), shortcuts to publish (STAFF) or the admin panel (ADMIN)
//   side column     → the account itself, the network in numbers, the directory page
const { t, count } = window.i18n; // interface language, see i18n.js

const roleNames = { STUDENT: 'Student', ALUMNI: 'Graduate', STAFF: 'Staff member', ADMIN: 'Administrator' };

// The masthead: a monogram, then who this is in plain words
function head(user, profile, career) {
  const job = career?.find(entry => !entry.endDate);
  const title = profile ? profile.fullName : t('My account');
  const lines = profile
    ? [el('span', {}, t('Class of {year}', { year: profile.graduationYear }) + (profile.city ? ', ' + profile.city : '')),
        job ? el('span', {}, t('{position} at {company}', job)) : null]
    : [el('span', {}, t(roleNames[user.role] ?? user.role))];
  const header = masthead('steps', title, lines);
  header.classList.add('account-head');
  header.querySelector('.sub').classList.add('identity');
  header.querySelector('h1').before(el('span', { class: 'monogram', 'aria-hidden': 'true' }, (profile?.fullName ?? user.email).charAt(0)));
  return header;
}

function section(id, title, ...children) {
  return el('section', { class: 'account-section', id, 'aria-labelledby': id + '-title' },
    el('div', { class: 'card-head' }, el('h2', { id: id + '-title' }, title)), children);
}

function applicationsSection(applications) {
  if (!applications.length) {
    return section('applications', t('My applications'), el('p', { class: 'meta' }, t('No applications yet.')),
      el('div', { class: 'actions' }, buttonLink('/job-postings', t('Browse job postings'), true)));
  }
  const rows = applications.map(application => [
    [link('/job-postings/' + application.jobPosting.id, application.jobPosting.title),
      el('p', { class: 'meta' }, application.jobPosting.company)],
    badge(application.status),
    date(application.createdAt),
    link('/job-applications/' + application.id, t('Open'))
  ]);
  return section('applications', t('My applications'), el('p', { class: 'meta' }, count(applications.length, 'application', 'applications')),
    table(t('My applications'), [t('Job posting'), t('Status'), t('Applied'), t('Actions')], rows));
}

function shortcutsSection(user) {
  const links = user.role === 'ADMIN'
    ? [buttonLink('/admin', t('Open the admin panel'))]
    : [buttonLink('/announcements/create', t('New announcement')), buttonLink('/job-postings/create', t('New job posting'), true)];
  return section('shortcuts', t('Shortcuts'), el('div', { class: 'actions' }, links));
}

// ---- the side column ----

const aside = (title, ...children) => el('section', { class: 'aside-block' }, el('h2', {}, title), children);
const fact = (name, value) => [el('dt', {}, name), el('dd', {}, value)];

// Lets a long address break before the @ rather than in the middle of a word
const emailParts = email => email.includes('@') ? [email.slice(0, email.indexOf('@')), el('wbr'), email.slice(email.indexOf('@'))] : [email];

function accountBlock(user) {
  return aside(t('Account'), el('dl', { class: 'facts' },
    fact(t('E-mail'), el('span', { class: 'email' }, ...emailParts(user.email))),
    fact(t('Role'), badge(user.role, true)),
    fact(t('Status'), badge(user.status)),
    fact(t('Member since'), date(user.createdAt, true))));
}

// The network in three figures; each figure is a link to the Connections page
function networkBlock(requests) {
  const figures = [
    [requests.filter(r => r.status === 'ACCEPTED').length, t('connected')],
    [requests.filter(r => r.direction === 'received' && r.status === 'PENDING').length, t('waiting for you')],
    [requests.filter(r => r.direction === 'sent' && r.status === 'PENDING').length, t('sent, no answer yet')]
  ];
  return aside(t('Network'),
    el('ul', { class: 'figures' }, figures.map(([n, label]) => el('li', {}, el('strong', {}, String(n)), ' ', el('span', {}, label)))),
    link('/connections', t('Open connections')));
}

function directoryBlock(profile) {
  return aside(t('In the directory'),
    el('p', { class: 'meta' }, t('Others who log in find you by name, class, city, job or degree. Your e-mail address is shown only to people you connect with.')),
    link('/directory/' + profile.id, t('See your directory page')));
}

export async function accountPage() {
  const [{ user, alumniProfile, career, education, applications }, requests] =
    await Promise.all([api('/account'), api('/connections').catch(() => [])]);
  const staff = user.role === 'STAFF' || user.role === 'ADMIN';
  const main = [
    waitingPanel(requests),
    career ? careerCard(career) : null,
    education ? educationCard(education) : null,
    applications ? applicationsSection(applications) : null,
    staff ? shortcutsSection(user) : null
  ].filter(Boolean);
  return [
    head(user, alumniProfile, career),
    el('div', { class: 'account-layout' },
      el('div', { class: 'account-main' }, main),
      el('aside', { class: 'account-aside', 'aria-label': t('Account summary') },
        accountBlock(user), networkBlock(requests), alumniProfile ? directoryBlock(alumniProfile) : null))
  ];
}
