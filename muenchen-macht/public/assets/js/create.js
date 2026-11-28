// The chooser: event or club. Organizer-only, so it guards the session first.
import { el, escapeHtml } from './utils.js';
import { requireUser } from './session.js';
import { storageNote } from './form-ui.js';
import { label, ROLE } from './labels.js';

const user = requireUser();   // redirects to /login.html?next=… when signed out
if (user) {
  // innerHTML, not textContent, so the <br> actually breaks the line. The name
  // is the only interpolated value and it is escaped before being inserted.
  el('#greeting').innerHTML =
    `Hello ${escapeHtml(String(user.name || '').split(' ')[0])},<br>what would you like to add?`;

  /* A fresh sign-up is not verified yet; say so here rather than letting them
     wonder why the badge on their listing looks different. */
  if (user.isVerified === false) {
    el('#form-status').innerHTML =
      `<div class="notice notice-ok">Signed in as ${escapeHtml(user.name)} ` +
      `(${escapeHtml(label(ROLE, user.role || 'initiative_host'))}). ` +
      `Your account is not verified yet, you can still add listings.</div>`;
  }

  storageNote(el('#storage-note'));
}
