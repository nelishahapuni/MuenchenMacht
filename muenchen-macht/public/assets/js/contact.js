import { api } from './api.js';
import { el, escapeHtml } from './utils.js';
import { validate, status, isEmail } from './validate.js';

const form = el('#contact-form');
const statusBox = el('#form-status');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { ok, data } = validate(form, {
    name:    v => v.trim().length < 2 ? 'Please enter your name.' : '',
    email:   v => !isEmail(v) ? 'Enter a valid email address.' : '',
    message: v => v.trim().length < 10 ? 'Tell us a little more (10 characters minimum).' : ''
  });
  if (!ok) { status(statusBox, 'err', 'Please fix the fields below.'); return; }

  const btn = el('#submit');
  btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const res = await api.submitContact(data);
    status(statusBox, 'ok', `Thanks — your message is queued (ref ${res.id}).`);
    form.reset();
  } catch (err) {
    status(statusBox, 'err', escapeHtml(err.message));
  } finally {
    btn.disabled = false; btn.textContent = 'Send message';
  }
});

(async () => {
  const [organizers, clubs] = await Promise.all([api.getOrganizers(), api.getClubs()]);
  el('#contact-organizers').innerHTML = organizers.map(o => {
    const club = clubs.find(c => c.id === o.clubId);
    return `<p><strong>${escapeHtml(o.name)}</strong><br>
      <span class="muted"><small>${escapeHtml(o.role)}${club ? ` · ${escapeHtml(club.name)}` : ''}</small></span><br>
      <a href="mailto:${escapeHtml(o.email)}">${escapeHtml(o.email)}</a></p>`;
  }).join('');
})();
