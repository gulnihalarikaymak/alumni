import { api, back, card, date, el, empty, heading, link } from './workspace-ui.js';

// Connection requests (DDD.md 4.19): anyone logged in asks an alumnus to connect
// from the alumnus's page (/directory/:id); the alumnus accepts or declines on
// /connections. Once accepted, both see each other's e-mail address.
//   GET /api/connections         my requests, sent and received
//   POST /api/connections        { profileId, message }
//   PATCH /api/connections/:id   { status: ACCEPTED | DECLINED }, the receiver only
//   DELETE /api/connections/:id  withdraw my pending request, or end a connection
const { t } = window.i18n; // interface language, see i18n.js

const roleNames = { STUDENT: 'A student', STAFF: 'A staff member', ADMIN: 'An administrator', ALUMNI: 'A graduate' };

// The other person: a name that links to their page for alumni, otherwise their role
function who(person) {
  return person.profileId ? link('/directory/' + person.profileId, person.fullName) : t(roleNames[person.role] ?? person.role);
}

const mail = email => link('mailto:' + email, email);

// A button that sends one request and then shows the page again (or the error).
// With a prompt it asks first; Cancel changes nothing.
function action(label, style, run, prompt) {
  const button = el('button', { class: style, type: 'button' }, label);
  button.addEventListener('click', async () => {
    if (button.disabled || (prompt && !window.confirm(prompt))) return;
    button.disabled = true;
    try {
      await run();
      location.reload();
    } catch (error) {
      const notice = document.querySelector('#action-error');
      notice.textContent = error.message;
      notice.hidden = false;
      notice.focus();
      button.disabled = false;
    }
  });
  return button;
}

const accept = id => action(t('Accept'), 'btn small', () => api('/connections/' + id, 'PATCH', { status: 'ACCEPTED' }));
const decline = id => action(t('Decline'), 'btn quiet small', () => api('/connections/' + id, 'PATCH', { status: 'DECLINED' }));
const removeButton = (id, label, prompt) => action(label, 'link danger', () => api('/connections/' + id, 'DELETE'), prompt);
const endConnection = id => removeButton(id, t('Remove connection'), t("Remove this connection? You will no longer see each other's e-mail."));
const withdraw = id => removeButton(id, t('Withdraw request'), t('Withdraw your request?'));

// ---- on an alumnus's page (/directory/:id) ----

// The card's heading with the request's state written out beside it, e.g. "Connect · Waiting for an answer"
function connectHead(state, style) {
  return el('div', { class: 'card-head' }, el('h2', {}, t('Connect')), state ? el('span', { class: 'badge ' + style }, state) : null);
}

const connectBox = (...children) => el('section', { class: 'card connect-card' }, ...children);
const note = (label, text) => text ? el('figure', { class: 'request-quote' },
  el('figcaption', { class: 'meta' }, label), el('blockquote', { class: 'request-note' }, text)) : null;

export async function connectCard(person) {
  const [requests, account] = await Promise.all([api('/connections'), api('/account')]);
  if (account.alumniProfile?.id === person.id) {
    return connectBox(connectHead(), el('p', { class: 'meta' }, t('This is your own page.')),
      el('div', { class: 'actions' }, link('/account', t('Edit your history on My account'))));
  }
  const request = requests.find(r => r.person.profileId === person.id);
  if (!request) return connectBox(connectHead(), sendForm(person));
  const since = date(request.respondedAt ?? request.createdAt, true);
  if (request.status === 'ACCEPTED') {
    return connectBox(connectHead(t('You are connected'), 'ACCEPTED'),
      el('p', {}, t('Connected since'), ' ', since, '.'),
      el('p', { class: 'connect-mail' }, t('E-mail'), ': ', mail(request.person.email)),
      el('div', { class: 'actions' }, endConnection(request.id)));
  }
  if (request.status === 'DECLINED') {
    return connectBox(connectHead(t('Declined'), 'REJECTED'), el('p', { class: 'meta' },
      request.direction === 'sent' ? t('Your request was declined.') : t('You declined their request.')));
  }
  if (request.direction === 'sent') {
    return connectBox(connectHead(t('Waiting for an answer'), 'PENDING'),
      el('p', {}, t('You sent a request on'), ' ', since, '. ', t('{name} has not answered yet.', { name: person.fullName })),
      note(t('Your note'), request.message),
      el('div', { class: 'actions' }, withdraw(request.id)),
      el('p', { class: 'meta' }, t('You can withdraw it until they answer.')));
  }
  return connectBox(connectHead(t('Waiting for you'), 'PENDING'),
    el('p', {}, t('{name} asked to connect with you.', { name: person.fullName })),
    note(t('Their note'), request.message),
    el('div', { class: 'actions' }, accept(request.id), decline(request.id)));
}

function sendForm(person) {
  const note = el('textarea', { name: 'message', rows: 3, maxlength: 300,
    placeholder: t('Say who you are and why you would like to connect (optional).') });
  const errorBox = el('p', { class: 'form-error', role: 'alert', hidden: true, tabindex: '-1' });
  const send = el('button', { class: 'btn', type: 'submit' }, t('Send request'));
  const formNode = el('form', { class: 'stack' },
    el('p', { class: 'meta' }, t('{name} sees your request and your e-mail address, and can accept or decline it. Their e-mail address is shown to you only if they accept.', { name: person.fullName })),
    errorBox, el('label', {}, t('Message'), note), el('div', { class: 'form-actions' }, send));
  formNode.addEventListener('submit', async event => {
    event.preventDefault();
    if (send.disabled) return;
    send.disabled = true;
    errorBox.hidden = true;
    try {
      await api('/connections', 'POST', { profileId: person.id, message: note.value });
      location.reload();
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      errorBox.focus();
      send.disabled = false;
    }
  });
  return formNode;
}

// ---- on My account: the requests waiting for this user's answer, if any ----

export function waitingPanel(requests) {
  const waiting = requests.filter(r => r.direction === 'received' && r.status === 'PENDING');
  if (!waiting.length) return null;
  return el('section', { class: 'account-section waiting', id: 'requests', 'aria-labelledby': 'requests-title' },
    el('div', { class: 'card-head' },
      el('h2', { id: 'requests-title' }, t(waiting.length === 1 ? '1 request waiting for your answer' : '{count} requests waiting for your answer', { count: waiting.length })),
      link('/connections', t('All connections'))),
    el('p', { class: 'meta' }, t('Accepting shares your e-mail address with them; declining is final.')),
    el('ol', { class: 'history requests' }, waiting.map(r => item(r, accept(r.id), decline(r.id)))));
}

// ---- /connections ----

function item(request, ...parts) {
  return el('li', {},
    el('div', { class: 'request-body' },
      el('h3', {}, who(request.person)),
      el('p', { class: 'meta' }, date(request.respondedAt ?? request.createdAt, true)),
      request.message ? el('blockquote', { class: 'request-note' }, request.message) : null,
      request.person.email ? el('p', {}, mail(request.person.email)) : null),
    el('div', { class: 'actions' }, parts));
}

function section(title, items, none) {
  return card(el('h2', {}, title), items.length ? el('ol', { class: 'history requests' }, items) : el('p', { class: 'meta' }, none));
}

export async function connectionsPage() {
  const requests = await api('/connections');
  const waiting = requests.filter(r => r.direction === 'received' && r.status === 'PENDING');
  const connected = requests.filter(r => r.status === 'ACCEPTED');
  const sent = requests.filter(r => r.direction === 'sent' && r.status !== 'ACCEPTED');
  return [
    back('/directory', t('Back to the directory')),
    heading(t('Connections'), t('Requests to connect, and the people you are connected with. E-mail addresses are shared only between connected people.')),
    requests.length ? null : empty(t('No requests yet. Find an alumnus with the search button and send a request from their page.'),
      link('/directory', t('Browse the directory'), 'btn')),
    ...(requests.length ? [
      section(t('Waiting for your answer'), waiting.map(r => item(r, accept(r.id), decline(r.id))), t('No requests are waiting.')),
      section(t('Connected'), connected.map(r => item(r, endConnection(r.id))), t('No connections yet.')),
      section(t('Sent'), sent.map(r => item(r, r.status === 'PENDING' ? withdraw(r.id) : el('span', { class: 'badge REJECTED' }, t('Declined')))),
        t('No requests sent.'))
    ] : [])
  ].filter(Boolean);
}
