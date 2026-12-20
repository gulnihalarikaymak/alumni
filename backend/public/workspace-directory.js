import { api, el, empty, link, masthead } from './workspace-ui.js';

// The alumni directory at /directory: students, alumni and staff find graduates
// by name, city, company, position, school or graduation year. Logged-in users
// only (access-rules.ts). GET /api/directory lists approved alumni and never an
// e-mail address (DDD.md 4.17).
//
// The search is a plain GET form: it reloads /directory?q=…&year=…, so a search
// can be bookmarked, shared and undone with the Back button.
const { t, count } = window.i18n; // interface language, see i18n.js

function searchForm(q, year) {
  const thisYear = new Date().getFullYear();
  const words = el('input', { type: 'search', name: 'q', maxlength: 100, autocomplete: 'off',
    placeholder: t('Name, city, company or school') });
  words.value = q;
  const graduation = el('input', { type: 'number', name: 'year', min: 1950, max: thisYear, step: 1,
    inputmode: 'numeric', placeholder: String(thisYear - 5) });
  graduation.value = year;
  return el('form', { class: 'directory-search', role: 'search', action: '/directory', method: 'get',
    'aria-label': t('Search the alumni directory') },
    el('label', { class: 'grow' }, t('Search'), words),
    el('label', {}, t('Graduation year'), graduation),
    el('div', { class: 'directory-search-actions' },
      el('button', { class: 'btn', type: 'submit' }, t('Search')),
      q || year ? link('/directory', t('Clear search')) : null),
    el('p', { class: 'meta' }, t('E-mail addresses are not shown in the directory.')));
}

function personCard(person) {
  const job = person.currentJob;
  return el('li', { class: 'card person-card' },
    el('span', { class: 'initial', 'aria-hidden': 'true' }, person.fullName.charAt(0)),
    el('div', { class: 'person-body' },
      el('h3', {}, person.fullName),
      el('p', { class: 'meta' }, [t('Class of {year}', { year: person.graduationYear }), person.city].filter(Boolean).join(' · ')),
      job ? el('p', { class: 'person-job' }, t('{position} at {company}', job)) : null,
      person.education.length
        ? el('ul', { class: 'person-degrees' }, person.education.map(degree =>
            el('li', {}, degree.degree + ', ' + degree.institution + ' (' + degree.graduationYear + ')')))
        : null));
}

export async function directoryPage() {
  const params = new URLSearchParams(location.search);
  const q = (params.get('q') ?? '').trim();
  const year = (params.get('year') ?? '').trim();
  const searching = Boolean(q || year);
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (year) query.set('year', year);

  let people = [];
  let problem = null;
  try {
    people = await api('/directory' + (searching ? '?' + query : ''));
  } catch (error) {
    if (error.status !== 400) throw error; // the page's own error view (workspace.js)
    problem = error.message; // a bad year or a too long search: say so above the form
  }

  const total = count(people.length, 'graduate', 'graduates');
  const subtitle = problem ? t('Check the search and try again.')
    : searching ? t('{count} match your search', { count: total })
    : t('{count}, newest graduates first', { count: total });
  const results = problem ? null
    : people.length ? el('ul', { class: 'directory' }, people.map(personCard))
    : empty(searching ? t('No alumni match your search.') : t('No alumni in the directory yet.'),
        searching ? link('/directory', t('Clear search'), 'btn quiet') : null);
  return [
    masthead('steps', t('Alumni directory'), subtitle),
    problem ? el('p', { class: 'form-error', role: 'alert' }, problem) : null,
    searchForm(q, year),
    results
  ].filter(Boolean); // workspace.js would print a null as text
}
