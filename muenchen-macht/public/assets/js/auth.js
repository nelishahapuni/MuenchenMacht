// Log in and register. Both end the same way: the organizer is signed in and
// continues to /create.html, where they choose an event or a club.
import { api, storageMode } from './api.js';
import { el, escapeHtml } from './utils.js';
import { validate, status, isEmail } from './validate.js';
import { signIn, currentUser } from './session.js';
import { options, pending } from './form-ui.js';
import { ROLES } from './labels.js';

const statusBox = el('#form-status');
const loginForm = el('#login-form');
const registerForm = el('#register-form');

/* Where to go once signed in. A guarded page sends visitors here with
   ?next=/create-event.html so logging in resumes what they were doing. */
function destination() {
  const next = new URLSearchParams(location.search).get('next') || '/create.html';
  /* Only ever continue to a path on this site — never to another origin. */
  return /^\/[\w./?=&-]*$/.test(next) ? next : '/create.html';
}

async function run(form, rules, call, busyLabel) {
  const { ok, data } = validate(form, rules);
  if (!ok) { status(statusBox, 'err', 'Please fix the fields below.'); return; }

  const done = pending(form, busyLabel);
  try {
    const res = await call(data);
    signIn(res.user, data.remember === 'on');
    status(statusBox, 'ok',
      `Signed in as ${escapeHtml(res.user.name)}. Taking you to the next step…`);
    location.assign(destination());
  } catch (err) {
    status(statusBox, 'err', escapeHtml(err.message));
    done();
  }
}

/* ------------------------------------------------------------------ login -- */

loginForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  run(loginForm, {
    email:    v => !isEmail(v) ? 'Enter a valid email address.' : '',
    password: v => v.length < 6 ? 'Password must be at least 6 characters.' : ''
  }, (d) => api.login(d), 'Signing in…');
});

/* --------------------------------------------------------------- register -- */

if (registerForm) {
  el('#role').innerHTML = options(ROLES, 'initiative_host');

  registerForm.addEventListener('submit', (e) => {
    e.preventDefault();
    run(registerForm, {
      name:     v => v.trim().length < 2 ? 'Please enter your name.' : '',
      email:    v => !isEmail(v) ? 'Enter a valid email address.' : '',
      password: v => v.length < 6 ? 'Password must be at least 6 characters.' : '',
      confirm:  (v, d) => v !== d.password ? 'Passwords do not match.' : '',
      terms:    v => v !== 'on' ? 'Please accept the community guidelines.' : ''
    }, (d) => api.register(d), 'Creating account…');
  });
}

/* ---------------------------------------------------------------- on load -- */

// Already signed in? Offer the next step rather than a second login.
const existing = currentUser();
if (existing) {
  status(statusBox, 'ok',
    `You are signed in as ${escapeHtml(existing.name)}. <a href="/create.html">Add an event or club</a>.`);
}

/* The server seeds every organizer already in organizers.json with a shared
   demo password, so the login page can be tried before registering. Only
   mention it when a server is actually answering. */
const demoHint = el('#demo-hint');
if (demoHint) {
  storageMode().then(mode => {
    if (mode !== 'server') return;
    demoHint.hidden = false;
    demoHint.innerHTML =
      'Demo accounts: any email from <code>data/organizers.json</code> ' +
      '(e.g. <code>eishockey@example.org</code>) with the password <code>matcha2026</code>.';
  });
}
