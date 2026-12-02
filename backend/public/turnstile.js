import { api, el } from './workspace-ui.js';

// The Cloudflare Turnstile widget (week 10) for the sign-up and "forgot my password"
// forms. The widget gives the browser a one-time token; the form sends it in the
// X-Turnstile-Token header and the server asks Cloudflare whether it is real
// (TurnstileGuard). When the check is off, GET /api/turnstile returns no site key
// and the widget is not shown.
const { t, lang } = window.i18n; // interface language, see i18n.js
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
let scriptLoaded; // the script is loaded once per page

function loadScript() {
  scriptLoaded ??= new Promise((resolve, reject) => {
    const script = el('script', { src: SCRIPT_URL, async: true });
    script.addEventListener('load', resolve);
    script.addEventListener('error', reject);
    document.head.append(script);
  });
  return scriptLoaded;
}

// Returns at once; the widget appears in `node` when Cloudflare's script is ready.
//   node       the place for the widget in the form
//   headers()  the token header for api()
//   reset()    a token works once: get a new one after every submit
export function turnstileWidget() {
  const node = el('div', { class: 'turnstile' });
  let widgetId;

  api('/turnstile')
    .then(async ({ siteKey }) => {
      if (!siteKey) return node.remove(); // the check is off
      await loadScript();
      const theme = document.documentElement.dataset.theme; // the site's light/dark choice
      widgetId = window.turnstile.render(node, {
        sitekey: siteKey,
        language: lang,
        theme: theme === 'light' || theme === 'dark' ? theme : 'auto',
      });
    })
    .catch(() => {
      node.replaceChildren(el('p', { class: 'form-error' },
        t('The robot check could not be loaded. Check your connection and reload the page.')));
    });

  return {
    node,
    headers: () => (widgetId === undefined ? {} : { 'X-Turnstile-Token': window.turnstile.getResponse(widgetId) ?? '' }),
    reset: () => { if (widgetId !== undefined) window.turnstile.reset(widgetId); },
  };
}
