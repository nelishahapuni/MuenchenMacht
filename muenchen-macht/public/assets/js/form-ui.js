// Small builders shared by the organizer creation forms: option lists, pill
// check-groups, the placeholder image picker, and the note that tells an
// organizer where their submission is being saved.
import { escapeHtml } from './utils.js';
import { storageMode } from './api.js';
import { PLACEHOLDERS, label } from './labels.js';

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

/** Radio grid of the placeholder artwork in /assets/img. */
export function imagePicker(container, name = 'image', selected = PLACEHOLDERS[0][0]) {
  if (!container) return;
  container.innerHTML = PLACEHOLDERS.map(([src, text], i) => {
    const id = `${name}-opt-${i}`;
    return `
      <label class="image-option" for="${id}">
        <input type="radio" id="${id}" name="${name}" value="${escapeHtml(src)}"
               ${src === selected ? 'checked' : ''}>
        <img src="${escapeHtml(src)}" alt="${escapeHtml(text)}" loading="lazy">
        <span class="image-option__label">${escapeHtml(text.split(' — ')[0])}</span>
      </label>`;
  }).join('');
}

/** Every checked box of one name, as an array. */
export const checkedValues = (form, name) =>
  [...form.querySelectorAll(`input[name="${name}"]:checked`)].map(i => i.value);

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
