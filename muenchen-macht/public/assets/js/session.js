// Who is signed in, for the whole site.
//
// "Keep me signed in" decides the store: localStorage survives closing the
// browser, sessionStorage is wiped with the tab. Everything else in the app
// just asks currentUser() and never touches storage directly.
const KEY = 'muenchenmacht.user';

export function currentUser() {
  for (const store of [localStorage, sessionStorage]) {
    try {
      const raw = store.getItem(KEY);
      if (raw) return JSON.parse(raw);
    } catch { /* storage blocked or value corrupted - treat as signed out */ }
  }
  return null;
}

export function signIn(user, remember = false) {
  signOut();
  try {
    (remember ? localStorage : sessionStorage).setItem(KEY, JSON.stringify(user));
  } catch { /* private browsing can refuse writes; the page still works */ }
  return user;
}

export function signOut() {
  for (const store of [localStorage, sessionStorage]) {
    try { store.removeItem(KEY); } catch {}
  }
}

/**
 * Guard for the organizer-only pages. Sends a signed-out visitor to the login
 * page and remembers where they were headed, so logging in continues the flow
 * instead of dumping them on the home page.
 */
export function requireUser() {
  const user = currentUser();
  if (user) return user;
  const next = location.pathname + location.search;
  location.replace(`/login.html?next=${encodeURIComponent(next)}`);
  return null;
}
