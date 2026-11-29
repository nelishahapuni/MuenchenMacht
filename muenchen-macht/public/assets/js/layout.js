// Renders the shared header and footer on every page, including the DE/EN
// language switcher menu so navigation and chrome update live without reload.
import { CONFIG } from './config.js';
import { currentUser, signOut } from './session.js';
import { getLang, setLang, onLangChange } from './i18n.js';

const COPY = {
  de: {
    brandLabel: 'München Macht - Startseite',
    menu: 'Menü',
    primaryNav: 'Hauptnavigation',
    langLabel: 'Sprache wechseln',
    nav: [
      { href: '/clubs.html',    label: 'Mitmachen' },
      { href: '/events.html',   label: 'Veranstaltungen' },
      { href: '/news.html',     label: 'Gute Nachrichten' },
      { href: '/about-us.html', label: 'Über uns' }
    ],
    login: 'Anmelden',
    logout: 'Abmelden',
    footerTagline: 'Deine Stadt lebt vom Mitmachen. Mehr Gemeinschaft. Weniger Suchen.',
    explore: 'Entdecken',
    account: 'Konto',
    create: 'Angebot eintragen',
    register: 'Registrieren',
    status: 'Hinweis',
    demoNote: 'Prototyp mit synthetischen Demo-Daten (HackaTUM · Stadt München).',
    dataMode: 'Datenmodus'
  },
  en: {
    brandLabel: 'München Macht - Home',
    menu: 'Menu',
    primaryNav: 'Primary navigation',
    langLabel: 'Change language',
    nav: [
      { href: '/clubs.html',    label: 'Activities' },
      { href: '/events.html',   label: 'Events' },
      { href: '/news.html',     label: 'Good News' },
      { href: '/about-us.html', label: 'About us' }
    ],
    login: 'Log in',
    logout: 'Log out',
    footerTagline: 'Your city thrives on participation. More community. Less searching.',
    explore: 'Explore',
    account: 'Account',
    create: 'Add listing',
    register: 'Register',
    status: 'Notice',
    demoNote: 'Prototype with synthetic demo data (HackaTUM · City of Munich).',
    dataMode: 'Data mode'
  }
};

const AUTH_PATHS = [
  '/login.html', '/register.html', '/create.html',
  '/create-event.html', '/create-club.html', '/submitted.html'
];

const escape = (s) => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

function currentPath() {
  const p = location.pathname;
  return p === '/' || p === '' ? '/index.html' : p;
}

function navLinks(path, c) {
  return c.nav.map(i =>
    `<a href="${i.href}"${i.href === path ? ' aria-current="page"' : ''}>${i.label}</a>`
  ).join('');
}

function langMenu(lang, c) {
  return `
    <div class="lang-menu" data-lang-menu>
      <button
        class="lang-menu__btn"
        type="button"
        aria-haspopup="menu"
        aria-expanded="false"
        aria-label="${escape(c.langLabel)}"
        data-lang-trigger
      >
        <svg class="lang-menu__globe" viewBox="0 0 20 20" fill="none" aria-hidden="true">
          <circle cx="10" cy="10" r="7.5"></circle>
          <ellipse cx="10" cy="10" rx="3.4" ry="7.5"></ellipse>
          <line x1="2.8" y1="10" x2="17.2" y2="10"></line>
        </svg>
        <span>${lang.toUpperCase()}</span>
        <span class="lang-menu__caret" aria-hidden="true">▾</span>
      </button>
      <div class="lang-menu__list" role="menu" hidden data-lang-list>
        <button type="button" role="menuitemradio" aria-checked="${lang === 'de'}" data-set-lang="de">
          <span>Deutsch</span>
          <span class="lang-menu__code">DE</span>
        </button>
        <button type="button" role="menuitemradio" aria-checked="${lang === 'en'}" data-set-lang="en">
          <span>English</span>
          <span class="lang-menu__code">EN</span>
        </button>
      </div>
    </div>`;
}

function authSlot(path, c) {
  const user = currentUser();
  const active = AUTH_PATHS.includes(path);
  if (!user) {
    return `<a class="btn btn-sm nav-auth" href="/login.html"${active ? ' aria-current="page"' : ''}>${escape(c.login)}</a>`;
  }
  const first = (user.name || user.email || '?').trim().charAt(0).toUpperCase();
  return `
    <div class="nav-account">
      <a class="nav-account__name" href="/create.html" title="${escape(user.email || '')}">
        <span class="nav-account__initial" aria-hidden="true">${escape(first)}</span>
        <span>${escape(user.name || user.email || '')}</span>
      </a>
      <button class="nav-account__out" type="button" data-signout>${escape(c.logout)}</button>
    </div>`;
}

function headerMarkup(path, lang) {
  const c = COPY[lang] || COPY.de;
  return `
  <header class="site-header" data-layout="header">
    <div class="container inner">
      <a class="brand" href="/index.html" aria-label="${escape(c.brandLabel)}">MM.</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="primary-nav">${escape(c.menu)}</button>
      <nav class="nav" id="primary-nav" aria-label="${escape(c.primaryNav)}">
        ${navLinks(path, c)}
      </nav>
      <div class="nav-right">
        ${langMenu(lang, c)}
        ${authSlot(path, c)}
      </div>
    </div>
  </header>`;
}

function footerMarkup(lang) {
  const c = COPY[lang] || COPY.de;
  return `
  <footer class="site-footer" data-layout="footer">
    <div class="container cols">
      <div>
        <h4>${CONFIG.SITE_NAME}</h4>
        <p class="muted">${escape(c.footerTagline)}</p>
      </div>
      <div>
        <h4>${escape(c.explore)}</h4>
        <ul>
          ${c.nav.map(item => `<li><a href="${item.href}">${escape(item.label)}</a></li>`).join('\n          ')}
        </ul>
      </div>
      <div>
        <h4>${escape(c.account)}</h4>
        <ul>
          ${currentUser()
            ? `<li><a href="/create.html">${escape(c.create)}</a></li>`
            : `<li><a href="/login.html">${escape(c.login)}</a></li>
          <li><a href="/register.html">${escape(c.register)}</a></li>`}
        </ul>
      </div>
      <div>
        <h4>${escape(c.status)}</h4>
        <p class="muted">${escape(c.demoNote)}</p>
        <p class="muted">${escape(c.dataMode)}: <code>${CONFIG.MODE}</code> · &copy; ${new Date().getFullYear()}</p>
      </div>
    </div>
  </footer>`;
}

let resizeHandler = null;
let docClickHandler = null;
let docKeyHandler = null;

function wireHeaderControls() {
  const btn = document.querySelector('.nav-toggle');
  const nav = document.getElementById('primary-nav');
  if (btn && nav) {
    const apply = () => {
      const small = window.matchMedia('(max-width: 820px)').matches;
      nav.hidden = small && btn.getAttribute('aria-expanded') !== 'true';
    };
    btn.addEventListener('click', () => {
      btn.setAttribute('aria-expanded', btn.getAttribute('aria-expanded') !== 'true');
      apply();
    });
    if (resizeHandler) window.removeEventListener('resize', resizeHandler);
    resizeHandler = apply;
    window.addEventListener('resize', resizeHandler);
    apply();
  }

  document.querySelector('[data-signout]')?.addEventListener('click', () => {
    signOut();
    const onPrivate = ['/create.html', '/create-event.html', '/create-club.html', '/submitted.html']
      .includes(currentPath());
    location.href = onPrivate ? '/index.html' : currentPath();
  });

  const menu = document.querySelector('[data-lang-menu]');
  const trigger = menu?.querySelector('[data-lang-trigger]');
  const list = menu?.querySelector('[data-lang-list]');
  if (menu && trigger && list) {
    const closeMenu = () => {
      trigger.setAttribute('aria-expanded', 'false');
      list.hidden = true;
    };
    const openMenu = () => {
      trigger.setAttribute('aria-expanded', 'true');
      list.hidden = false;
    };
    trigger.addEventListener('click', (ev) => {
      ev.stopPropagation();
      if (list.hidden) openMenu();
      else closeMenu();
    });
    list.querySelectorAll('[data-set-lang]').forEach(opt => {
      opt.addEventListener('click', () => {
        const next = opt.getAttribute('data-set-lang');
        closeMenu();
        setLang(next);
      });
    });

    if (docClickHandler) document.removeEventListener('click', docClickHandler);
    docClickHandler = (ev) => {
      if (!menu.contains(ev.target)) closeMenu();
    };
    document.addEventListener('click', docClickHandler);

    if (docKeyHandler) document.removeEventListener('keydown', docKeyHandler);
    docKeyHandler = (ev) => {
      if (ev.key === 'Escape' && !list.hidden) {
        closeMenu();
        trigger.focus();
      }
    };
    document.addEventListener('keydown', docKeyHandler);
  }
}

export function mountLayout() {
  const path = currentPath();
  const lang = getLang();

  const headerEl = document.querySelector('[data-layout="header"]');
  if (headerEl) headerEl.outerHTML = headerMarkup(path, lang);

  const footerEl = document.querySelector('[data-layout="footer"]');
  if (footerEl) footerEl.outerHTML = footerMarkup(lang);

  wireHeaderControls();
}

mountLayout();
onLangChange(() => mountLayout());
