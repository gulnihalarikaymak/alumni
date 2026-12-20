// The search button at the top right of every page, for logged-in users:
// it opens a search box that suggests alumni while you type (GET /api/directory
// with ?limit=6). A suggestion opens that alumnus's page (/directory/:id); Enter
// with no suggestion chosen opens every result (/directory?q=…).
// The box follows the WAI-ARIA combobox pattern: ↑ ↓ choose, Enter opens, Esc closes.
// account.js calls peopleSearch.attach() once it knows someone is logged in.
(() => {
  const { t } = window.i18n;
  const SUGGESTIONS = 6;
  const WAIT_MS = 200; // wait for a pause in typing, so not every key sends a request
  // A magnifying glass (a fixed string, no user data)
  const ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">' +
    '<circle cx="10.5" cy="10.5" r="6.25"/><path d="m15.2 15.2 5.3 5.3"/></svg>';

  const node = (tag, className, text) => {
    const n = document.createElement(tag);
    if (className) n.className = className;
    if (text !== undefined) n.textContent = text; // user data only ever as text
    return n;
  };

  function attach(actions, menuButton) {
    const button = node('button', 'search-button');
    button.type = 'button';
    button.setAttribute('aria-label', t('Search alumni'));
    button.setAttribute('aria-expanded', 'false');
    button.setAttribute('aria-controls', 'people-search');
    button.insertAdjacentHTML('afterbegin', ICON);

    const panel = node('div', 'people-search');
    panel.id = 'people-search';
    panel.hidden = true;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-label', t('Search alumni'));
    const input = node('input');
    Object.assign(input, { type: 'search', placeholder: t('Name, city, company or school'), autocomplete: 'off', maxLength: 100 });
    input.setAttribute('role', 'combobox');
    input.setAttribute('aria-autocomplete', 'list');
    input.setAttribute('aria-expanded', 'false');
    input.setAttribute('aria-controls', 'people-search-list');
    input.setAttribute('aria-label', t('Search alumni'));
    const list = node('ul', 'people-search-list');
    list.id = 'people-search-list';
    list.setAttribute('role', 'listbox');
    list.setAttribute('aria-label', t('Suggestions'));
    const status = node('p', 'people-search-status', t('Type at least 2 letters.'));
    status.setAttribute('role', 'status');
    panel.append(input, list, status);
    menuButton.before(button);
    actions.append(panel);

    let options = []; // [{ node, href }]
    let active = -1;
    let timer;
    let request;

    function setOpen(open) {
      panel.hidden = !open;
      button.setAttribute('aria-expanded', String(open));
      if (open) {
        if (menuButton.getAttribute('aria-expanded') === 'true') menuButton.click(); // one panel at a time
        input.focus();
        input.select();
      }
    }

    function choose(index) {
      options.forEach((option, i) => option.node.setAttribute('aria-selected', String(i === index)));
      active = index;
      if (index >= 0) {
        input.setAttribute('aria-activedescendant', options[index].node.id);
        options[index].node.scrollIntoView({ block: 'nearest' });
      } else input.removeAttribute('aria-activedescendant');
    }

    function show(entries, q) {
      options = entries.map((person, i) => {
        const item = node('li', 'people-search-option');
        item.id = 'people-search-option-' + i;
        item.setAttribute('role', 'option');
        const job = person.currentJob ? t('{position} at {company}', person.currentJob) : person.city;
        item.append(node('span', 'people-search-name', person.fullName),
          node('span', 'people-search-meta', [t('Class of {year}', { year: person.graduationYear }), job].filter(Boolean).join(' · ')));
        return { node: item, href: '/directory/' + person.id };
      });
      const all = node('li', 'people-search-option people-search-all', t('See all results for “{q}”', { q }));
      all.id = 'people-search-option-all';
      all.setAttribute('role', 'option');
      options.push({ node: all, href: '/directory?q=' + encodeURIComponent(q) });
      options.forEach(option => option.node.addEventListener('click', () => location.assign(option.href)));
      list.replaceChildren(...options.map(option => option.node));
      input.setAttribute('aria-expanded', 'true');
      choose(-1);
      status.textContent = entries.length
        ? t('{count} suggestions. Use the arrow keys to choose one.', { count: entries.length })
        : t('No alumni match “{q}”.', { q });
    }

    function clear(message) {
      options = [];
      list.replaceChildren();
      input.setAttribute('aria-expanded', 'false');
      choose(-1);
      status.textContent = message;
    }

    async function suggest() {
      const q = input.value.trim();
      request?.abort(); // an older answer must not replace a newer one
      if (q.length < 2) return clear(t('Type at least 2 letters.'));
      request = new AbortController();
      status.textContent = t('Searching…');
      try {
        const response = await fetch('/api/directory?limit=' + SUGGESTIONS + '&q=' + encodeURIComponent(q),
          { headers: { Accept: 'application/json' }, signal: request.signal });
        if (response.status === 401) return location.assign('/login?next=' + encodeURIComponent(location.pathname));
        if (!response.ok) return clear(t('The search could not be completed. Please try again.'));
        show(await response.json(), q);
      } catch (error) {
        if (error.name !== 'AbortError') clear(t('The service could not be reached. Check your connection and try again.'));
      }
    }

    button.addEventListener('click', () => setOpen(panel.hidden));
    input.addEventListener('input', () => {
      clearTimeout(timer);
      timer = setTimeout(suggest, WAIT_MS);
    });
    input.addEventListener('keydown', event => {
      if (event.key === 'ArrowDown' && options.length) {
        event.preventDefault();
        choose((active + 1) % options.length);
      } else if (event.key === 'ArrowUp' && options.length) {
        event.preventDefault();
        choose(active <= 0 ? options.length - 1 : active - 1);
      } else if (event.key === 'Enter') {
        event.preventDefault();
        const q = input.value.trim();
        if (active >= 0) location.assign(options[active].href);
        else if (q) location.assign('/directory?q=' + encodeURIComponent(q));
      } else if (event.key === 'Escape') {
        event.stopPropagation();
        setOpen(false);
        button.focus();
      }
    });
    // A click outside the box and its button closes it
    document.addEventListener('click', event => {
      if (!panel.hidden && !panel.contains(event.target) && !button.contains(event.target)) setOpen(false);
    });
    // "/" opens the search from anywhere, unless you are typing in a field
    document.addEventListener('keydown', event => {
      const typing = event.target.closest?.('input, textarea, select, [contenteditable="true"]');
      if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setOpen(true);
      }
    });
  }

  window.peopleSearch = { attach };
})();
