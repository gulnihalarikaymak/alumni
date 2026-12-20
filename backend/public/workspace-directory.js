import { api, back, card, date, el, empty, link, masthead } from './workspace-ui.js';
import { connectCard } from './workspace-connections.js';

// The alumni directory: students, alumni and staff find graduates by name, city,
// company, position, school or graduation year. Logged-in users only
// (access-rules.ts). GET /api/directory lists approved alumni and never an
// e-mail address (DDD.md 4.17). The search button next to ☰ (people-search.js)
// suggests alumni while you type and leads here:
//   /directory?q=…&year=…  every result; it also updates while you type
//   /directory/:id         one alumnus: every job and degree, and a request to connect
const { t, count } = window.i18n; // interface language, see i18n.js
const WAIT_MS = 250; // wait for a pause in typing before asking again

function personCard(person) {
  const job = person.currentJob;
  return el('li', { class: 'card person-card' },
    el('span', { class: 'initial', 'aria-hidden': 'true' }, person.fullName.charAt(0)),
    el('div', { class: 'person-body' },
      el('h3', {}, link('/directory/' + person.id, person.fullName)),
      el('p', { class: 'meta' }, [t('Class of {year}', { year: person.graduationYear }), person.city].filter(Boolean).join(' · ')),
      job ? el('p', { class: 'person-job' }, t('{position} at {company}', job)) : null,
      person.education.length
        ? el('ul', { class: 'person-degrees' }, person.education.map(degree =>
            el('li', {}, degree.degree + ', ' + degree.institution + ' (' + degree.graduationYear + ')')))
        : null));
}

// The search words → the API's query string ("" when there is nothing to search)
function queryOf(q, year) {
  const query = new URLSearchParams();
  if (q) query.set('q', q);
  if (year) query.set('year', year);
  return query.toString();
}

// Asks the API and returns { subtitle, nodes } for the results area.
async function results(q, year) {
  const query = queryOf(q, year);
  let people;
  try {
    people = await api('/directory' + (query ? '?' + query : ''));
  } catch (error) {
    if (error.status !== 400) throw error; // the page's own error view (workspace.js)
    return { subtitle: t('Check the search and try again.'), nodes: [el('p', { class: 'form-error', role: 'alert' }, error.message)] };
  }
  const total = count(people.length, 'graduate', 'graduates');
  if (!people.length) {
    return { subtitle: t('{count} match your search', { count: total }),
      nodes: [empty(query ? t('No alumni match your search.') : t('No alumni in the directory yet.'),
        query ? link('/directory', t('Clear search'), 'btn quiet') : null)] };
  }
  return {
    subtitle: query ? t('{count} match your search', { count: total }) : t('{count}, newest graduates first', { count: total }),
    nodes: [el('ul', { class: 'directory' }, people.map(personCard))]
  };
}

export async function directoryPage() {
  const params = new URLSearchParams(location.search);
  const words = el('input', { type: 'search', name: 'q', maxlength: 100, autocomplete: 'off',
    placeholder: t('Name, city, company or school') });
  words.value = (params.get('q') ?? '').trim();
  const thisYear = new Date().getFullYear();
  const graduation = el('input', { type: 'number', name: 'year', min: 1950, max: thisYear, step: 1,
    inputmode: 'numeric', placeholder: String(thisYear - 5) });
  graduation.value = (params.get('year') ?? '').trim();

  const first = await results(words.value, graduation.value);
  const head = masthead('steps', t('Alumni directory'), first.subtitle);
  const area = el('div', { class: 'directory-results', 'aria-live': 'polite' }, first.nodes);
  // Still a plain GET form: Enter, or a browser without JavaScript, loads /directory?q=…
  const formNode = el('form', { class: 'directory-search', role: 'search', action: '/directory', method: 'get',
    'aria-label': t('Search the alumni directory') },
    el('label', { class: 'grow' }, t('Search'), words),
    el('label', {}, t('Graduation year'), graduation),
    el('div', { class: 'directory-search-actions' }, el('button', { class: 'btn', type: 'submit' }, t('Search'))),
    el('p', { class: 'meta' }, t('Results update as you type. E-mail addresses are not shown in the directory.')));

  // While you type: ask again after a short pause and keep the address in step,
  // so Back, a bookmark or a reload shows the same search.
  let timer;
  let latest = 0;
  const update = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      const mine = ++latest;
      const q = words.value.trim();
      const year = graduation.value.trim();
      if (year && year.length < 4) return; // a year is being typed
      const query = queryOf(q, year);
      history.replaceState(null, '', '/directory' + (query ? '?' + query : ''));
      try {
        const next = await results(q, year);
        if (mine !== latest) return; // a newer search has already answered
        head.querySelector('.sub').textContent = next.subtitle;
        area.replaceChildren(...next.nodes);
      } catch (error) {
        if (mine === latest) area.replaceChildren(el('p', { class: 'form-error', role: 'alert' }, error.message));
      }
    }, WAIT_MS);
  };
  words.addEventListener('input', update);
  graduation.addEventListener('input', update);
  return [head, formNode, area];
}

// "1 Sep 2021 – present"
const span = job => [date(job.startDate, true), ' – ', job.endDate ? date(job.endDate, true) : t('present')];

export async function personPage(id) {
  const person = await api('/directory/' + id); // 404 → workspace.js shows the 404 page
  const job = person.currentJob;
  const connect = await connectCard(person);
  return el('div', { class: 'person-page' },
    back('/directory', t('Back to the directory')),
    el('header', { class: 'page-head' }, el('div', { class: 'profile' },
      el('span', { class: 'initial', 'aria-hidden': 'true' }, person.fullName.charAt(0)),
      el('div', {}, el('h1', {}, person.fullName),
        el('p', { class: 'sub' }, [t('Class of {year}', { year: person.graduationYear }), person.city].filter(Boolean).join(' · ')),
        job ? el('p', { class: 'person-job' }, t('{position} at {company}', job)) : null))),
    el('div', { class: 'split' },
      card(el('h2', {}, t('Career history')), person.career.length
        ? el('ol', { class: 'history' }, person.career.map(entry => el('li', {},
            el('div', {}, el('h3', {}, t('{position} at {company}', entry)), el('p', { class: 'meta' }, span(entry))))))
        : el('p', { class: 'meta' }, t('No jobs listed.'))),
      card(el('h2', {}, t('Education')), person.education.length
        ? el('ol', { class: 'history' }, person.education.map(degree => el('li', {},
            el('div', {}, el('h3', {}, degree.degree), el('p', { class: 'meta' }, degree.institution + ' · ' + degree.graduationYear)))))
        : el('p', { class: 'meta' }, t('No degrees listed.')))),
    connect);
}
