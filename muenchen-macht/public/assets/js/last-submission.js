// Hands the record that was just created from a creation form to the
// confirmation page. Session-scoped and tiny: ids, titles and the few fields
// the summary shows, so a refresh of /submitted.html still has something to
// display without re-posting anything.
const KEY = 'muenchenmacht.lastSubmission';

export function remember(kind, item, storage) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify({ kind, item, storage }));
  } catch { /* storage blocked - the confirmation page falls back to a generic message */ }
}

export function recall() {
  try {
    const raw = sessionStorage.getItem(KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}
