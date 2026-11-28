// Renders the shared header and footer on every page, so navigation
// lives in one file instead of being copy-pasted into six documents.
import { CONFIG } from './config.js';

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

function renderHeader(path) {
  const el = document.querySelector('[data-layout="header"]');
  if (!el) return;
  const authActive = ['/login.html', '/register.html'].includes(path);
  el.outerHTML = `
  <header class="site-header">
    <div class="container inner">
      <a class="brand" href="/index.html">
        <img src="/assets/img/logo.svg" alt="" width="28" height="28">
        <span>${CONFIG.SITE_NAME}</span>
      </a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">Menu</button>
      <nav class="nav" id="primary-nav" aria-label="Primary">
        ${navLinks(path)}
        <a class="btn btn-sm nav-auth" href="/login.html"${authActive ? ' aria-current="page"' : ''}>Log in</a>
      </nav>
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
          <li><a href="/login.html">Log in</a></li>
          <li><a href="/register.html">Register</a></li>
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

export function mountLayout() {
  const path = currentPath();
  renderHeader(path);
  renderFooter();
  wireMobileNav();
}

mountLayout();
