// The club form. clubs.json is a deep record — grouped sections here keep that
// manageable, and the sessions block repeats for each regular group.
import { api, storageMode } from './api.js';
import { el, els, escapeHtml } from './utils.js';
import { validate, isValid, status, setError, isEmail, wireLiveClear } from './validate.js';
import { requireUser } from './session.js';
import { options, pills, checkedValues, pending, storageNote, liveValidity, markRequired } from './form-ui.js';
import { createImageUploader } from './image-upload.js';
import {
  CLUB_CATEGORIES, DAYS, SEASONS, AGE_GROUPS, GENDERS, SKILL_LEVELS,
  LEVEL_TAGS, AUDIENCE_TAGS, VIBE_TAGS, LANGUAGES
} from './labels.js';
import { remember } from './last-submission.js';

const user = requireUser();
const form = el('#club-form');
const statusBox = el('#form-status');
const scheduleBox = el('#schedules');
const template = el('#schedule-template');
let uploader, refreshValidity;

/* Option sets referenced by data-options in the session template. */
const SELECTS = {
  days: DAYS, seasons: SEASONS, ages: AGE_GROUPS,
  genders: GENDERS, skills: SKILL_LEVELS
};

/* ---------------------------------------------------------- session blocks -- */

function renumber() {
  els('[data-schedule]', scheduleBox).forEach((node, i) => {
    el('[data-schedule-title]', node).textContent = `Session ${i + 1}`;
    // The first session is required, so only later ones can be removed.
    el('[data-remove]', node).hidden = i === 0;
  });
}

function addSchedule() {
  const node = template.content.firstElementChild.cloneNode(true);
  els('select[data-options]', node).forEach(sel => {
    sel.innerHTML = options(SELECTS[sel.dataset.options] || []);
  });
  el('[data-remove]', node).addEventListener('click', () => {
    node.remove();
    renumber();
    refreshValidity?.();   // removing a session can change whether the form is valid
  });
  scheduleBox.appendChild(node);
  renumber();
  refreshValidity?.();
  return node;
}

/** Reads every session block into the array clubs.json expects. */
const readSchedules = () => els('[data-schedule]', scheduleBox).map(node => {
  const out = {};
  els('[data-field]', node).forEach(input => { out[input.dataset.field] = input.value; });
  return out;
});

/* ------------------------------------------------------------------ setup -- */

function fillFields() {
  el('#category').innerHTML = options(CLUB_CATEGORIES, 'neighborhood_culture');
  pills(el('#languages'), 'languages', LANGUAGES, ['de']);
  pills(el('#level'), 'level', LEVEL_TAGS, ['beginner-friendly']);
  pills(el('#audience'), 'audience', AUDIENCE_TAGS, ['adults-all-ages']);
  pills(el('#vibe'), 'vibe', VIBE_TAGS, ['community-first']);
  storageNote(el('#storage-note'));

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

  // Submit stays greyed out until the fields, the sessions and at least one
  // image are all valid.
  refreshValidity = liveValidity(form, () =>
    isValid(form, RULES) && !validateSchedules(readSchedules()) && uploader.count() >= 1);

  // The person filling this in is the obvious first contact.
  if (user) {
    el('#contactName').value = user.name || '';
    el('#contactEmail').value = user.email || '';
  }
  addSchedule();
  el('#add-schedule').addEventListener('click', () => {
    addSchedule().scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  refreshValidity();
}

/* ------------------------------------------------------------- validation -- */

const RULES = {
  name:             v => v.trim().length < 3 ? 'Give the club a name.' : '',
  shortDescription: v => v.trim().length < 10 ? 'Write the one-line description.' : '',
  fullDescription:  v => v.trim().length < 40 ? 'Write a paragraph about the club.' : '',
  discipline:       v => !v.trim() ? 'Name at least one discipline.' : '',
  howToJoin:        v => v.trim().length < 10 ? 'Explain how someone joins.' : '',
  contactName:      v => v.trim().length < 2 ? 'Who should people contact?' : '',
  contactRole:      v => !v.trim() ? 'What is their role?' : '',
  contactEmail:     v => !isEmail(v) ? 'Enter a valid email address.' : '',
  feeMonthly:       v => !v.trim() ? 'State a fee, or write "Free".' : ''
};

/** Checks the session blocks, which sit outside FormData's reach. */
function validateSchedules(schedules) {
  if (!schedules.length) return 'Add at least one session.';
  for (const [i, s] of schedules.entries()) {
    const n = i + 1;
    if (!s.groupName?.trim()) return `Session ${n}: name the group.`;
    if (!s.locationName?.trim()) return `Session ${n}: name the venue.`;
    if (!s.district?.trim()) return `Session ${n}: which district is it in?`;
    if (!s.startTime || !s.endTime) return `Session ${n}: set a start and end time.`;
    if (s.endTime <= s.startTime) return `Session ${n}: it must end after it starts.`;
  }
  return '';
}

/* ----------------------------------------------------------------- submit -- */

form?.addEventListener('submit', async (e) => {
  e.preventDefault();
  const { ok, data } = validate(form, RULES);
  const schedules = readSchedules();
  const scheduleError = validateSchedules(schedules);
  setError(form, 'schedules', scheduleError);
  const images = uploader.getImages();
  const needsImage = images.length < 1;
  setError(form, 'images', needsImage ? 'Upload at least one image.' : '');
  el('#image-upload').classList.toggle('is-invalid', needsImage);

  if (!ok || scheduleError || needsImage) {
    status(statusBox, 'err', 'Please fix the fields below.');
    form.querySelector('.error:not(:empty)')?.closest('.field, .form-section')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return;
  }

  const done = pending(form, 'Submitting…');
  try {
    const payload = {
      ...data,
      // Checkbox groups and the session list are not plain form values.
      languages: checkedValues(form, 'languages'),
      level: checkedValues(form, 'level'),
      audience: checkedValues(form, 'audience'),
      vibe: checkedValues(form, 'vibe'),
      freeTrial: el('#freeTrial').checked,
      schedules,
      // Images travel as data URLs; the server writes them to
      // assets/img/<club-id>/image-<n>, numbered by how many were uploaded.
      images
    };
    const { item } = await api.createClub(payload);
    remember('club', item, await storageMode());
    location.assign('/submitted.html');
  } catch (err) {
    status(statusBox, 'err', escapeHtml(err.message));
    done();
    refreshValidity();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

if (user) fillFields();
