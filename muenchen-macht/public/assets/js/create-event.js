// The event form. Validates, posts through api.createEvent (which appends to
// data/events.json), then hands the new record to the confirmation page.
import { api, storageMode } from './api.js';
import { el, escapeHtml, showError } from './utils.js';
import { validate, isValid, status, setError, wireLiveClear } from './validate.js';
import { requireUser } from './session.js';
import { options, pending, storageNote, liveValidity, markRequired } from './form-ui.js';
import { createImageUploader } from './image-upload.js';
import { EVENT_CATEGORIES } from './labels.js';
import { remember } from './last-submission.js';

const user = requireUser();
const form = el('#event-form');
const statusBox = el('#form-status');
let uploader, refreshValidity;

/** Rounds "now" up to the next half hour and returns it as datetime-local. */
function localInput(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`
       + `T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

async function fillFields() {
  el('#category').innerHTML = options(EVENT_CATEGORIES, 'Community');
  storageNote(el('#storage-note'));

  // Device-upload tiles. A change here (upload or remove) re-checks the submit
  // button and, once the organizer has interacted, surfaces the "need one
  // image" message if they clear the last tile.
  uploader = createImageUploader(el('#image-upload'), {
    onChange: () => {
      const ok = uploader.count() >= 1;
      setError(form, 'images', ok ? '' : 'Upload at least one image.');
      el('#image-upload').classList.toggle('is-invalid', !ok);
      refreshValidity();
    }
  });

  // Mark the required fields, and clear a field's red outline as soon as it is
  // fixed after a failed submit.
  markRequired(form, Object.keys(RULES));
  wireLiveClear(form, RULES);

  // Submit stays greyed out until every field is valid AND an image exists.
  refreshValidity = liveValidity(form, () => isValid(form, RULES) && uploader.count() >= 1);

  // A sensible default: one week out, 18:00–20:00.
  const start = new Date();
  start.setDate(start.getDate() + 7);
  start.setHours(18, 0, 0, 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);
  el('#startsAt').value = localInput(start);
  el('#endsAt').value = localInput(end);

  /* Offer the organizer's own club first, then every other listed club. */
  try {
    const clubs = await api.getClubs();
    const mine = clubs.filter(c => c.clubId === user?.clubId);
    const rest = clubs.filter(c => c.clubId !== user?.clubId);
    el('#clubId').insertAdjacentHTML('beforeend',
      [...mine, ...rest].map(c =>
        `<option value="${escapeHtml(c.clubId)}"${c.clubId === user?.clubId ? ' selected' : ''}>`
        + `${escapeHtml(c.name)}${c.clubId === user?.clubId ? ' (your club)' : ''}</option>`
      ).join(''));
  } catch (err) {
    // The club list is a convenience; an event can still be submitted without it.
    console.warn('Could not load clubs for the picker', err);
  }
}

const RULES = {
  title:     v => v.trim().length < 3 ? 'Give the event a title.' : '',
  summary:   v => v.trim().length < 10 ? 'Write a sentence or two of summary.' : '',
  venue:     v => v.trim().length < 2 ? 'Where does it take place?' : '',
  startsAt:  v => Number.isNaN(Date.parse(v)) ? 'Pick a start date and time.' : '',
  endsAt:   (v, d) => Number.isNaN(Date.parse(v))
    ? 'Pick an end date and time.'
    : Date.parse(v) <= Date.parse(d.startsAt) ? 'The event must end after it starts.' : '',
  price:     v => !(Number(v) >= 0) ? 'Enter 0 or more.' : '',
  seatsLeft: v => !(Number(v) >= 0) || !Number.isInteger(Number(v))
    ? 'Enter a whole number of places.' : ''
};

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { ok, data } = validate(form, RULES);
  const images = uploader.getImages();
  const needsImage = images.length < 1;
  setError(form, 'images', needsImage ? 'Upload at least one image.' : '');
  el('#image-upload').classList.toggle('is-invalid', needsImage);

  if (!ok || needsImage) {
    status(statusBox, 'err', 'Please fix the fields below.');
    form.querySelector('.error:not(:empty)')?.closest('.field, .form-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const done = pending(form, 'Submitting…');
  try {
    // Images travel as data URLs; the server writes them to
    // assets/img/<event-id>/image-<n>, numbered by how many were uploaded.
    const { item } = await api.createEvent({ ...data, images });
    remember('event', item, await storageMode());
    location.assign('/submitted.html');
  } catch (err) {
    status(statusBox, 'err', escapeHtml(err.message));
    done();
    refreshValidity();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

if (user) fillFields().catch(err => showError(statusBox, err));
