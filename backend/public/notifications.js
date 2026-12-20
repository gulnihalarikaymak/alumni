// The bell between the search button and ☰, for logged-in users: it lists the
// notifications from GET /api/notifications (DDD.md 4.20), newest first.
// Nothing is stored on the server. The browser remembers when the list was last
// opened (localStorage "notificationsSeen"): what came after is new, and the bell
// shows how many. Opening the list marks them as seen. Items that wait for the
// user (a request to answer, accounts to approve) stay until they are done.
// account.js calls notifications.attach() once it knows someone is logged in.
(() => {
  const { t, count } = window.i18n;
  const SEEN_KEY = 'notificationsSeen';
  // A bell (a fixed string, no user data)
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true">' +
    '<path d="M6.2 16.5V11a5.8 5.8 0 0 1 11.6 0v5.5l1.7 1.9H4.5z"/><path d="M10 20.2a2.1 2.1 0 0 0 4 0"/></svg>';

  const node = (tag, className, text) => {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text; // user data only ever as text
    return n;
  };

  const someone = { STUDENT: 'A student', STAFF: 'A staff member', ADMIN: 'An administrator', ALUMNI: 'A graduate' };
  const applicationWords = { REVIEWED: 'reviewed', ACCEPTED: 'accepted', REJECTED: 'not accepted' };
  const who = item => item.name || t(someone[item.role] ?? item.role);

  // The sentence for one notification, in the reader's language
  function sentence(item) {
    switch (item.kind) {
      case 'connection-request': return t('{who} wants to connect with you.', { who: who(item) });
      case 'connection-answer': return item.status === 'ACCEPTED'
        ? t('{who} accepted your request. You can now see their e-mail address.', { who: who(item) })
        : t('{who} declined your request.', { who: who(item) });
      case 'application-status': return t('Your application for {title}: {status}.', { title: item.title, status: t(applicationWords[item.status] ?? item.status) });
      case 'announcement': return t('New announcement: {title}', { title: item.title });
      case 'event-reminder': return t('Your event {title} is {when}.', { title: item.title, when: relative(item.startsAt) });
      case 'accounts-pending': return t('{accounts} waiting for your approval.', { accounts: count(item.count, 'account', 'accounts') });
      default: return item.kind;
    }
  }

  // "2 hours ago", "tomorrow", "in 3 days"
  function relative(iso) {
    const seconds = (new Date(iso).getTime() - Date.now()) / 1000;
    const format = new Intl.RelativeTimeFormat(window.i18n.locale, { numeric: 'auto' });
    for (const [unit, size] of [['day', 86400], ['hour', 3600], ['minute', 60]]) {
      if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
    }
    return format.format(0, 'minute');
  }

  function attach(actions, menuButton) {
    const button = node('button', 'search-button notify-button');
    button.type = 'button';
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'notifications');
    button.insertAdjacentHTML('afterbegin', ICON);
    const badge = node('span', 'notify-count');
    badge.hidden = true;
    badge.setAttribute('aria-hidden', 'true'); // the button's label says the number
    button.append(badge);

    const panel = node('div', 'people-search notify-panel');
    panel.id = 'notifications';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-labelledby', 'notifications-title');
    const title = node('h2', 'notify-title', t('Notifications'));
    title.id = 'notifications-title';
    const list = node('ul', 'notify-list');
    const status = node('p', 'people-search-status', t('Loading…'));
    status.setAttribute('role', 'status');
    panel.append(title, list, status);
    menuButton.before(button); // search, bell, ☰
    actions.append(panel);

    let items = [];
    const seen = () => localStorage.getItem(SEEN_KEY) ?? '';
    const isNew = item => item.time > seen();

    function label() {
      const fresh = items.filter(isNew).length;
      badge.hidden = fresh === 0;
      badge.textContent = fresh > 9 ? '9+' : String(fresh);
      button.setAttribute('aria-label', fresh ? t('Notifications, {count} new', { count: fresh }) : t('Notifications'));
    }

    function draw() {
      list.replaceChildren(...items.map(item => {
        const link = node('a', 'notify-item' + (isNew(item) ? ' new' : ''));
        link.href = item.href;
        link.append(node('span', 'notify-text', sentence(item)));
        if (item.message) link.append(node('span', 'notify-note', '“' + item.message + '”'));
        const meta = node('span', 'notify-meta', relative(item.time));
        if (item.action) meta.append(node('span', 'notify-action', t('Waiting for you')));
        link.append(meta);
        const li = node('li');
        li.append(link);
        return li;
      }));
      status.textContent = items.length ? '' : t('No notifications. Requests, answers, application news and reminders appear here.');
      status.hidden = items.length > 0;
    }

    async function load() {
      try {
        const response = await fetch('/api/notifications', { headers: { Accept: 'application/json' }, cache: 'no-store' });
        if (!response.ok) throw new Error(String(response.status));
        items = await response.json();
      } catch {
        items = [];
        status.textContent = t('Notifications could not be loaded. Try again later.');
      }
      label();
    }

    function setOpen(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) {
        if (menuButton.getAttribute('aria-expanded') === 'true') menuButton.click(); // one panel at a time
        draw(); // still marks what is new this time
        if (items.length) localStorage.setItem(SEEN_KEY, items[0].time);
        label();
        (list.querySelector('a') ?? title).focus?.();
      }
    }

    title.tabIndex = -1;
    button.addEventListener('click', () => setOpen(panel.hidden));
    panel.addEventListener('keydown', event => {
      if (event.key === 'Escape') { setOpen(false); button.focus(); }
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') { // move between the items
        const links = [...list.querySelectorAll('a')];
        const i = links.indexOf(document.activeElement);
        links[(i + (event.key === 'ArrowDown' ? 1 : links.length - 1)) % links.length]?.focus();
        event.preventDefault();
      }
    });
    document.addEventListener('click', event => {
      if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
    });
    load();
  }

  window.notifications = { attach };
})();
