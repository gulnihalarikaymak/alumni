import { api, buttonLink, el, link } from './workspace-ui.js';
import { turnstileWidget } from './turnstile.js';

// "Forgot my password" (week 10, DDD 4.15). Two pages:
//   /forgot-password  sends POST /api/auth/forgot-password { email }; the server
//                     e-mails a link (through Mailtrap) to /reset-password?token=…
//   /reset-password   sends POST /api/auth/reset-password { token, password }
const { t } = window.i18n; // interface language, see i18n.js

function page(kicker, title, intro, card) {
  return el('div', { class: 'register' },
    el('div', { class: 'register-intro' }, el('p', { class: 'kicker' }, kicker), el('h1', {}, title), el('p', {}, intro)),
    card);
}

// Runs one form submit: disables the button, shows the API's error in errorBox.
function onSubmit(formNode, submit, errorBox, send) {
  formNode.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    submit.disabled = true;
    formNode.setAttribute('aria-busy', 'true');
    errorBox.hidden = true;
    try {
      await send();
    } catch (error) {
      errorBox.textContent = error.message;
      errorBox.hidden = false;
      errorBox.focus();
    }
    submit.disabled = false;
    formNode.removeAttribute('aria-busy');
  });
}

// Shows a result in the card and moves the focus to its title.
function showResult(card, title, ...children) {
  const heading = el('h2', { tabindex: '-1' }, title);
  card.replaceChildren(el('div', { class: 'stack', role: 'status' }, heading, ...children));
  heading.focus();
}

export function forgotPasswordPage() {
  const card = el('section', { class: 'card', 'aria-labelledby': 'forgot-title' });
  const errorBox = el('p', { class: 'form-error', role: 'alert', hidden: true, tabindex: '-1' });
  const submit = el('button', { class: 'btn', type: 'submit' }, t('Send reset link'));
  const robotCheck = turnstileWidget(); // Cloudflare Turnstile, see turnstile.js
  const formNode = el('form', { class: 'stack' }, errorBox,
    el('label', {}, t('E-mail'), el('input', { name: 'email', type: 'email', autocomplete: 'email', required: true })),
    robotCheck.node,
    el('div', { class: 'form-actions' }, submit),
    el('p', { class: 'meta' }, link('/login', t('Back to log in'))));

  onSubmit(formNode, submit, errorBox, async () => {
    try {
      await api('/auth/forgot-password', 'POST', { email: formNode.elements.email.value }, robotCheck.headers());
    } catch (error) {
      robotCheck.reset(); // the token was used; get a new one for the next try
      throw error;
    }
    // The same answer for every e-mail: the page does not tell who has an account.
    showResult(card, t('Check your e-mail'),
      el('p', {}, t('If an account uses this e-mail, we sent it a link to reset the password. The link works for 60 minutes.')),
      el('div', { class: 'form-actions' }, buttonLink('/login', t('Back to log in'), true)));
  });

  card.append(el('h2', { id: 'forgot-title' }, t('Forgot your password?')), formNode);
  return page(t('Password help'), t('Reset your password'),
    t('Enter the e-mail you registered with. We will send you a link to choose a new password.'), card);
}

export function resetPasswordPage() {
  // The token from the e-mail's link. It is taken out of the address bar at once,
  // so it does not stay in the browser history or get shared with a screenshot.
  const token = new URLSearchParams(location.search).get('token');
  history.replaceState(null, '', location.pathname);

  const card = el('section', { class: 'card', 'aria-labelledby': 'reset-title' });
  const intro = t('Choose a new password. After the change you are logged out everywhere and log in again with the new password.');
  if (!token) {
    card.append(el('h2', { id: 'reset-title' }, t('This link is not complete')),
      el('p', {}, t('Open the link from the e-mail again, or ask for a new one.')),
      el('div', { class: 'form-actions' }, buttonLink('/forgot-password', t('Ask for a new link'))));
    return page(t('Password help'), t('Choose a new password'), intro, card);
  }

  const errorBox = el('p', { class: 'form-error', role: 'alert', hidden: true, tabindex: '-1' });
  const submit = el('button', { class: 'btn', type: 'submit' }, t('Save new password'));
  const formNode = el('form', { class: 'stack' }, errorBox,
    el('label', {}, t('New password'), el('span', { class: 'hint', id: 'password-hint' }, t('At least 8 characters.')),
      el('input', { name: 'password', type: 'password', autocomplete: 'new-password', required: true, minlength: 8, maxlength: 128, 'aria-describedby': 'password-hint' })),
    el('label', {}, t('Repeat password'),
      el('input', { name: 'passwordRepeat', type: 'password', autocomplete: 'new-password', required: true })),
    el('div', { class: 'form-actions' }, submit),
    el('p', { class: 'meta' }, link('/forgot-password', t('Ask for a new link'))));

  // The two passwords must match before the browser lets the form submit.
  const { password, passwordRepeat } = formNode.elements;
  const checkRepeat = () => passwordRepeat.setCustomValidity(
    passwordRepeat.value && passwordRepeat.value !== password.value ? t('The passwords do not match.') : '');
  password.addEventListener('input', checkRepeat);
  passwordRepeat.addEventListener('input', checkRepeat);

  onSubmit(formNode, submit, errorBox, async () => {
    await api('/auth/reset-password', 'POST', { token, password: password.value });
    try { sessionStorage.removeItem('menu'); } catch { /* storage blocked */ } // every session ended
    showResult(card, t('Your password was changed'),
      el('p', {}, t('Log in with your new password.')),
      el('div', { class: 'form-actions' }, buttonLink('/login', t('Log in'))));
  });

  card.append(el('h2', { id: 'reset-title' }, t('Choose a new password')), formNode);
  return page(t('Password help'), t('Choose a new password'), intro, card);
}
