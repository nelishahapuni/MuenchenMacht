// Small shared form-validation helper used by contact and auth pages.
export function setError(form, field, message) {
  const slot = form.querySelector(`[data-error-for="${field}"]`);
  if (slot) slot.textContent = message || '';
  // A red outline on the control itself, shown only while it has an error.
  const control = form.querySelector(`[name="${field}"]`);
  if (control) control.classList.toggle('is-invalid', !!message);
}
export function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach(s => (s.textContent = ''));
  form.querySelectorAll('.is-invalid').forEach(c => c.classList.remove('is-invalid'));
}

/**
 * Clears a field's red outline the moment it becomes valid again, but never
 * flags an untouched field - it only acts on controls already marked invalid.
 * So outlines appear on a submit attempt and melt away as each one is fixed.
 */
export function wireLiveClear(form, rules) {
  form.addEventListener('input', (e) => {
    const name = e.target?.name;
    if (!name || !(name in rules)) return;
    const control = form.querySelector(`[name="${name}"]`);
    if (!control?.classList.contains('is-invalid')) return;
    const data = Object.fromEntries(new FormData(form));
    if (!rules[name](data[name] ?? '', data)) setError(form, name, '');
  });
}
export function status(target, kind, message) {
  target.innerHTML = message
    ? `<div class="notice notice-${kind}">${message}</div>`
    : '';
}
export const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

export function validate(form, rules) {
  clearErrors(form);
  const data = Object.fromEntries(new FormData(form));
  let ok = true;
  for (const [field, check] of Object.entries(rules)) {
    const msg = check(data[field] ?? '', data);
    if (msg) { setError(form, field, msg); ok = false; }
  }
  return { ok, data };
}

/**
 * Same rule run as validate(), but silent: returns true/false without writing
 * any error messages into the DOM. Used to keep the submit button's disabled
 * state in sync on every keystroke, where showing errors would be naggy.
 */
export function isValid(form, rules) {
  const data = Object.fromEntries(new FormData(form));
  for (const [field, check] of Object.entries(rules)) {
    if (check(data[field] ?? '', data)) return false;
  }
  return true;
}
