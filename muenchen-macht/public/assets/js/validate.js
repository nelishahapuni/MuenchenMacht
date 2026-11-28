// Small shared form-validation helper used by contact and auth pages.
export function setError(form, field, message) {
  const slot = form.querySelector(`[data-error-for="${field}"]`);
  if (slot) slot.textContent = message || '';
}
export function clearErrors(form) {
  form.querySelectorAll('[data-error-for]').forEach(s => (s.textContent = ''));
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
