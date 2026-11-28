import { api } from './api.js';
import { el, escapeHtml } from './utils.js';
import { validate, status, isEmail } from './validate.js';

const statusBox = el('#form-status');
const loginForm = el('#login-form');
const registerForm = el('#register-form');

async function run(form, rules, call, pendingLabel) {
  const { ok, data } = validate(form, rules);
  if (!ok) { status(statusBox, 'err', 'Please fix the fields below.'); return; }
  const btn = form.querySelector('button[type="submit"]');
  const label = btn.textContent;
  btn.disabled = true; btn.textContent = pendingLabel;
  try {
    const res = await call(data);
    // Session storage only — replace with a real token/cookie flow behind api.js.
    sessionStorage.setItem('muenchenmacht.user', JSON.stringify(res.user));
    status(statusBox, 'ok', `Signed in as ${escapeHtml(res.user.name)}. <a href="/index.html">Go to home</a>.`);
    form.reset();
  } catch (err) {
    status(statusBox, 'err', escapeHtml(err.message));
  } finally {
    btn.disabled = false; btn.textContent = label;
  }
}

loginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  run(loginForm, {
    email:    v => !isEmail(v) ? 'Enter a valid email address.' : '',
    password: v => v.length < 6 ? 'Password must be at least 6 characters.' : ''
  }, api.login, 'Signing in…');
});

registerForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  run(registerForm, {
    name:     v => v.trim().length < 2 ? 'Please enter your name.' : '',
    email:    v => !isEmail(v) ? 'Enter a valid email address.' : '',
    password: v => v.length < 6 ? 'Password must be at least 6 characters.' : '',
    confirm:  (v, d) => v !== d.password ? 'Passwords do not match.' : '',
    terms:    v => v !== 'on' ? 'Please accept the community guidelines.' : ''
  }, api.register, 'Creating account…');
});

// Reflect an existing mock session in the header.
const stored = sessionStorage.getItem('muenchenmacht.user');
if (stored) {
  const { name } = JSON.parse(stored);
  status(statusBox, 'ok', `You are already signed in as ${escapeHtml(name)}.`);
}
