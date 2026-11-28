// Small builders shared by the organizer creation forms: option lists, pill
// check-groups, live submit-button gating, and the note that tells an organizer
// where their submission is being saved.
import { escapeHtml } from './utils.js';
import { storageMode } from './api.js';
import { label } from './labels.js';

/** [['Sports','Sports'], …] -> <option> markup. `selected` marks one. */
export const options = (pairs, selected = '') => pairs.map(([value, text]) =>
  `<option value="${escapeHtml(value)}"${value === selected ? ' selected' : ''}>${escapeHtml(text)}</option>`
).join('');

/**
 * Fills a .pills container with checkboxes styled as tappable pills.
 * `values` may be plain strings (labelled via labels.js) or [value, text].
 */
export function pills(container, name, values, checked = []) {
  if (!container) return;
  container.innerHTML = values.map((entry, i) => {
    const [value, text] = Array.isArray(entry) ? entry : [entry, label({}, entry)];
    const id = `${name}-${i}`;
    return `
      <label class="pill" for="${id}">
        <input type="checkbox" id="${id}" name="${name}" value="${escapeHtml(value)}"
               ${checked.includes(value) ? 'checked' : ''}>
        <span>${escapeHtml(text)}</span>
      </label>`;
  }).join('');
}

/**
 * Appends a required-marker star to the label of each named field. Driven by
 * the form's validation rules, so the stars and the rules can never drift
 * apart. Safe to call more than once.
 */
export function markRequired(form, names) {
  for (const name of names) {
    const lbl = form.querySelector(`label[for="${name}"]`);
    if (lbl && !lbl.querySelector('.req')) {
      lbl.insertAdjacentHTML('beforeend', ' <span class="req" aria-hidden="true">*</span>');
    }
  }
}

/** Every checked box of one name, as an array. */
export const checkedValues = (form, name) =>
  [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);

/**
 * Keeps the submit button greyed out until the whole form is valid.
 *
 * `isValidFn` returns true when every requirement is met (fields, and anything
 * outside FormData such as the uploaded image or session blocks). The button
 * starts disabled and re-evaluates on every input and change, including on
 * fields added to the form later. Returns a `refresh()` the caller can invoke
 * after a change the form's own events don't cover (e.g. an image upload).
 */
export function liveValidity(form, isValidFn) {
  const btn = form.querySelector('button[type="submit"]');
  const refresh = () => {
    if (!btn) return;
    // Only a greyed *look* — the button stays fully clickable so that clicking
    // an incomplete form runs the submit handler, which marks the missing
    // fields red and scrolls to the first one. A real `disabled` (or even
    // aria-disabled) would swallow the click and leave the organizer with no
    // clue what is missing.
    btn.classList.toggle('is-disabled', !isValidFn());
  };
  form.addEventListener('input', refresh);
  form.addEventListener('change', refresh);
  refresh();
  return refresh;
}

/** Disables the submit button and swaps its label while a request is in flight. */
export function pending(form, busyLabel) {
  const btn = form.querySelector('button[type="submit"]');
  if (!btn) return () => {};
  const original = btn.textContent;
  btn.disabled = true;
  btn.textContent = busyLabel;
  return () => { btn.disabled = false; btn.textContent = original; };
}

/**
 * Tells the organizer where a submission ends up. With `node server.js`
 * running that is the JSON files on disk; on a static host it is this browser
 * only, which is worth saying plainly before someone fills in a long form.
 */
export async function storageNote(target) {
  if (!target) return;
  const mode = await storageMode();
  target.textContent = mode === 'server'
    ? 'Saved to the site data files on this machine.'
    : 'No server running — submissions are saved in this browser only.';
}
