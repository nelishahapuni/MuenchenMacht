// Renders the shared header and footer on every page, so navigation
// lives in one file instead of being copy-pasted into six documents.
import { CONFIG } from './config.js';
import { currentUser, signOut } from './session.js';

const NAV = [
  { href: '/index.html',    label: 'Home' },
  { href: '/events.html',   label: 'Events' },
  { href: '/clubs.html',    label: 'Clubs' },
  { href: '/about-us.html', label: 'About us' },
  { href: '/contact.html',  label: 'Contact' }
];

function currentPath() {
  const p = location.pathname;
  return p === '/' || p === '' ? '/index.html' : p;
}

function navLinks(path) {
  return NAV.map(i =>
    `<a href="${i.href}"${i.href === path ? ' aria-current="page"' : ''}>${i.label}</a>`
  ).join('');
}

const AUTH_PATHS = [
  '/login.html', '/register.html', '/create.html',
  '/create-event.html', '/create-club.html', '/submitted.html'
];

const escape = (s) => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function authSlot(path) {
  const user = currentUser();
  const active = AUTH_PATHS.includes(path);
  if (!user) {
    return `<a class="btn btn-sm nav-auth" href="/login.html"${active ? ' aria-current="page"' : ''}>Log in</a>`;
  }
  const first = (user.name || user.email || '?').trim().charAt(0).toUpperCase();
  return `
    <div class="nav-account">
      <a class="nav-account__name" href="/create.html" title="${escape(user.email || '')}">
        <span class="nav-account__initial" aria-hidden="true">${escape(first)}</span>
        <span>${escape((user.name || user.email || '').split(' ')[0])}</span>
      </a>
      <button class="nav-account__out" type="button" data-signout>Log out</button>
    </div>`;
}

function renderHeader(path) {
  const el = document.querySelector('[data-layout="header"]');
  if (!el) return;
  el.outerHTML = `
  <header class="site-header">
    <div class="container inner">
      <a class="brand" href="/index.html" aria-label="${CONFIG.SITE_NAME} — home">MM.</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">Menu</button>
      <nav class="nav" id="primary-nav" aria-label="Primary">
        ${navLinks(path)}
      </nav>
      ${authSlot(path)}
    </div>
  </header>`;
}

function renderFooter() {
  const el = document.querySelector('[data-layout="footer"]');
  if (!el) return;
  el.outerHTML = `
  <footer class="site-footer">
    <div class="container cols">
      <div>
        <h4>${CONFIG.SITE_NAME}</h4>
        <p class="muted">Events, clubs and organizers in one place.</p>
      </div>
      <div>
        <h4>Explore</h4>
        <ul>
          <li><a href="/events.html">Events</a></li>
          <li><a href="/clubs.html">Clubs</a></li>
          <li><a href="/about-us.html">About us</a></li>
        </ul>
      </div>
      <div>
        <h4>Account</h4>
        <ul>
          ${currentUser()
            ? `<li><a href="/create.html">Create an event or club</a></li>`
            : `<li><a href="/login.html">Log in</a></li>
          <li><a href="/register.html">Register</a></li>`}
          <li><a href="/contact.html">Contact</a></li>
        </ul>
      </div>
      <div>
        <h4>Status</h4>
        <p class="muted">Data mode: <code>${CONFIG.MODE}</code></p>
        <p class="muted">&copy; ${new Date().getFullYear()}</p>
      </div>
    </div>
  </footer>`;
}

function wireMobileNav() {
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (!btn || !nav) return;
  const apply = () => {
    const small = window.matchMedia('(max-width: 820px)').matches;
    nav.hidden = small && btn.getAttribute('aria-expanded') !== 'true';
  };
  btn.addEventListener('click', () => {
    btn.setAttribute('aria-expanded', btn.getAttribute('aria-expanded') !== 'true');
    apply();
  });
  window.addEventListener('resize', apply);
  apply();
}

function wireSignOut() {
  document.querySelector('[data-signout]')?.addEventListener('click', () => {
    signOut();
    /* Organizer-only pages would bounce straight back to the login screen, so
       sign-out from one of those lands on the home page instead. */
    const onPrivate = ['/create.html', '/create-event.html', '/create-club.html', '/submitted.html']
      .includes(currentPath());
    location.href = onPrivate ? '/index.html' : currentPath();
  });
}

export function mountLayout() {
  const path = currentPath();
  renderHeader(path);
  renderFooter();
  wireMobileNav();
  wireSignOut();
}

mountLayout();
