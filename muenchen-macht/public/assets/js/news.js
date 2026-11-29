// Good News & Community Archive page powered by recaps.json + clubs.json.
// Supports DE/EN switching, period archive tabs, category/text search, and
// a "by date / on your birthday" archive lookup.
import { api } from './api.js';
import { CONFIG } from './config.js';
import { el, escapeHtml as e } from './utils.js';
import { safeImageUrl } from './club-shared.js';
import { getLang, onLangChange } from './i18n.js';

const COPY = {
  de: {
    pageTitle: 'Gute Nachrichten · München Macht',
    eyebrow: 'München Macht · Gute Nachrichten',
    title: 'Was Menschen in deiner Stadt möglich machen',
    intro: 'Vergiss das tägliche Drama - entdecke echte Rückblicke aus Vereinen, Chören, Jugendgruppen und Nachbarschaftsprojekten in München und Umgebung.',
    labelSearch: 'Suche',
    searchPlaceholder: 'Verein, Viertel oder Thema…',
    labelCategory: 'Bereich',
    labelDate: 'Nach Datum (z. B. Geburtstag)',
    reset: 'Zurücksetzen',
    demoBadge: 'Demo-Rückblicke',
    allCats: 'Alle Bereiche',
    tabs: [
      ['all', 'Alle Rückblicke'],
      ['last_week', 'Letzte Woche'],
      ['2026-11', 'November'],
      ['2026-10', 'Oktober'],
      ['2026-09', 'September'],
      ['summer', 'Sommer']
    ],
    cats: {
      sports_club: 'Sport & Bewegung',
      social_volunteering: 'Ehrenamt & Soziales',
      civic_emergency: 'Feuerwehr & Zivilschutz',
      neighborhood_culture: 'Kultur & Nachbarschaft',
      youth_family: 'Kinder & Jugend'
    },
    countOne: '1 gute Nachricht im Archiv',
    countMany: (n) => `${n} gute Nachrichten im Archiv`,
    featuredBadge: 'Aktueller Rückblick',
    visitClub: 'Zum Verein →',
    empty: 'Für diese Auswahl gibt es im Demo-Archiv noch keinen Rückblick. Setze einen Filter zurück, um weiterzustöbern.',
    dateExact: (d) => `Treffer für dein gewähltes Datum (${d}):`,
    dateClosest: (d) => `Kein exakter Eintrag für ${d} im Demo-Archiv - hier sind die zeitlich nächsten Rückblicke rund um diesen Tag:`,
    loadErr: 'Rückblicke konnten nicht geladen werden.'
  },
  en: {
    pageTitle: 'Good News · München Macht',
    eyebrow: 'München Macht · Good News',
    title: 'See what people in your city made happen',
    intro: 'Take a break from daily drama - explore community recaps from clubs, choirs, youth groups, and neighborhood projects across Munich and the region.',
    labelSearch: 'Search',
    searchPlaceholder: 'Club, district, or topic…',
    labelCategory: 'Category',
    labelDate: 'Pick a date (e.g. your birthday)',
    reset: 'Reset',
    demoBadge: 'Demo recaps',
    allCats: 'All categories',
    tabs: [
      ['all', 'All recaps'],
      ['last_week', 'Last week'],
      ['2026-11', 'November'],
      ['2026-10', 'October'],
      ['2026-09', 'September'],
      ['summer', 'Summer']
    ],
    cats: {
      sports_club: 'Sports & Activity',
      social_volunteering: 'Volunteering & Social',
      civic_emergency: 'Civic & Rescue',
      neighborhood_culture: 'Culture & Neighborhood',
      youth_family: 'Youth & Family'
    },
    countOne: '1 good news story in archive',
    countMany: (n) => `${n} good news stories in archive`,
    featuredBadge: 'Featured recap',
    visitClub: 'Visit club →',
    empty: 'No recaps match this filter in the demo archive. Try clearing a filter to browse more stories.',
    dateExact: (d) => `Community stories from ${d}:`,
    dateClosest: (d) => `No exact entry for ${d} in the demo archive - showing the closest community recaps around that date:`,
    loadErr: 'Could not load recaps.'
  }
};

const dict = () => COPY[getLang()] || COPY.de;

let items = [];
let state = { period: 'all', q: '', cat: '', date: '' };

async function loadRecaps() {
  if (api.getRecaps) return api.getRecaps();
  const r = await fetch(
    CONFIG.MODE === 'mock' ? `${CONFIG.MOCK_BASE}/recaps.json` : `${CONFIG.API_BASE}/recaps`
  );
  if (!r.ok) throw new Error('Recaps unavailable');
  return r.json();
}

function applyStaticCopy() {
  const c = dict();
  document.title = c.pageTitle;
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const key = node.getAttribute('data-i18n');
    if (key in c && typeof c[key] === 'string') node.textContent = c[key];
  });
  const qEl = el('#news-q');
  if (qEl) qEl.placeholder = c.searchPlaceholder;
}

function renderTabsAndSelects() {
  const c = dict();
  const tabsEl = el('#news-tabs');
  if (tabsEl) {
    tabsEl.innerHTML = c.tabs.map(([id, label]) => `
      <button
        type="button"
        role="tab"
        class="news-tab"
        aria-selected="${state.period === id}"
        data-period="${id}"
      >${e(label)}</button>`).join('');

    tabsEl.querySelectorAll('[data-period]').forEach(btn => {
      btn.addEventListener('click', () => {
        state.period = btn.dataset.period;
        state.date = '';
        const dateEl = el('#news-date');
        if (dateEl) dateEl.value = '';
        renderTabsAndSelects();
        renderStories();
      });
    });
  }

  const catEl = el('#news-cat');
  if (catEl) {
    const cats = [...new Set(items.map(i => i.category).filter(Boolean))];
    catEl.innerHTML = `<option value="">${e(c.allCats)}</option>` +
      cats.map(k => `<option value="${e(k)}">${e(c.cats[k] || k)}</option>`).join('');
    catEl.value = state.cat;
  }
}

function formatDate(iso, lang) {
  const locale = lang === 'de' ? 'de-DE' : 'en-GB';
  const d = new Date(iso);
  if (Number.isNaN(+d)) return '';
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

function matchesPeriod(item, period) {
  if (period === 'all') return true;
  const iso = item.publishedAt || '';
  if (period === 'last_week') {
    const d = new Date(iso);
    const ref = new Date('2026-11-29T23:59:59+01:00');
    const diffDays = (ref - d) / (1000 * 60 * 60 * 24);
    return diffDays >= 0 && diffDays <= 8;
  }
  if (period === 'summer') {
    return iso.startsWith('2026-07') || iso.startsWith('2026-08');
  }
  return iso.startsWith(period);
}

function renderStories() {
  const lang = getLang();
  const c = dict();
  const noteEl = el('#news-date-note');
  const featEl = el('#news-featured');
  const listEl = el('#news-list');

  let list = items.filter(it => {
    if (!state.date && !matchesPeriod(it, state.period)) return false;
    if (state.cat && it.category !== state.cat) return false;
    if (state.q) {
      const hay = `${it.title} ${it.summary} ${it.description} ${it.clubName} ${it.place} ${(it.highlights || []).join(' ')}`.toLowerCase();
      if (!hay.includes(state.q.toLowerCase())) return false;
    }
    return true;
  });

  if (noteEl) noteEl.hidden = true;

  if (state.date) {
    // Compare by month-day so "on your birthday" works for any year the user enters!
    const picked = new Date(`${state.date}T12:00:00`);
    const pickedDay = state.date.slice(5, 10); // MM-DD
    const exact = list.filter(it => (it.publishedAt || '').slice(5, 10) === pickedDay);
    const prettyDate = !Number.isNaN(+picked)
      ? picked.toLocaleDateString(lang === 'de' ? 'de-DE' : 'en-GB', { day: 'numeric', month: 'long' })
      : state.date;

    if (exact.length) {
      list = exact;
      if (noteEl) {
        noteEl.textContent = c.dateExact(prettyDate);
        noteEl.hidden = false;
      }
    } else if (list.length && !Number.isNaN(+picked)) {
      const dayOfYear = d => Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 86400000);
      const targetDoy = dayOfYear(picked);
      list = [...list]
        .sort((a, b) => {
          const da = Math.abs(dayOfYear(new Date(a.publishedAt)) - targetDoy);
          const db = Math.abs(dayOfYear(new Date(b.publishedAt)) - targetDoy);
          return da - db;
        })
        .slice(0, 6);
      if (noteEl) {
        noteEl.textContent = c.dateClosest(prettyDate);
        noteEl.hidden = false;
      }
    }
  } else {
    list.sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  }

  el('#news-count').textContent = list.length === 1 ? c.countOne : c.countMany(list.length);

  if (!list.length) {
    if (featEl) featEl.innerHTML = '';
    if (listEl) listEl.innerHTML = `<div class="news-empty">${e(c.empty)}</div>`;
    return;
  }

  const [lead, ...rest] = list;
  if (featEl) {
    const imgSrc = safeImageUrl(lead.imageUrl) || '/assets/img/club-fallback.svg';
    const clubHref = lead.clubId ? `/club.html?id=${encodeURIComponent(lead.clubId)}` : '/clubs.html';
    featEl.innerHTML = `
      <article class="news-featured">
        <img class="news-featured__img" src="${e(imgSrc)}" alt="${e(lead.title)}"
             onerror="this.src='/assets/img/club-fallback.svg'">
        <div class="news-featured__body">
          <div class="story-card__meta-row">
            <span class="story-pill">${e(c.featuredBadge)}</span>
            <span class="story-date">${e(formatDate(lead.publishedAt, lang))}</span>
            ${lead.place ? `<span class="story-pill story-pill--place">${e(lead.place)}</span>` : ''}
          </div>
          <h2>${e(lead.title)}</h2>
          <p>${e(lead.description || lead.summary)}</p>
          ${lead.highlights?.length ? `<div class="story-highlights">${lead.highlights.map(h => `<span>${e(h)}</span>`).join('')}</div>` : ''}
          <div class="story-card__foot">
            <span class="story-card__club">${e(lead.clubName)}</span>
            <a class="story-card__link" href="${clubHref}">${e(c.visitClub)}</a>
          </div>
        </div>
      </article>`;
  }

  if (listEl) {
    listEl.innerHTML = rest.map(it => {
      const imgSrc = safeImageUrl(it.imageUrl) || '/assets/img/club-fallback.svg';
      const clubHref = it.clubId ? `/club.html?id=${encodeURIComponent(it.clubId)}` : '/clubs.html';
      return `
        <article class="story-card">
          <img class="story-card__img" src="${e(imgSrc)}" alt="${e(it.title)}" loading="lazy"
               onerror="this.src='/assets/img/club-fallback.svg'">
          <div class="story-card__body">
            <div class="story-card__meta-row">
              <span class="story-date">${e(formatDate(it.publishedAt, lang))}</span>
              ${it.category ? `<span class="story-pill">${e(c.cats[it.category] || it.category)}</span>` : ''}
              ${it.place ? `<span class="story-pill story-pill--place">${e(it.place)}</span>` : ''}
            </div>
            <h3>${e(it.title)}</h3>
            <p>${e(it.description || it.summary)}</p>
            ${it.highlights?.length ? `<div class="story-highlights">${it.highlights.map(h => `<span>${e(h)}</span>`).join('')}</div>` : ''}
            <div class="story-card__foot">
              <span class="story-card__club">${e(it.clubName)}</span>
              <a class="story-card__link" href="${clubHref}">${e(c.visitClub)}</a>
            </div>
          </div>
        </article>`;
    }).join('');
  }
}

function wireControls() {
  el('#news-q')?.addEventListener('input', ev => {
    state.q = ev.target.value.trim();
    renderStories();
  });
  el('#news-cat')?.addEventListener('change', ev => {
    state.cat = ev.target.value;
    renderStories();
  });
  el('#news-date')?.addEventListener('change', ev => {
    state.date = ev.target.value;
    if (state.date) {
      state.period = 'all';
      renderTabsAndSelects();
    }
    renderStories();
  });
  el('#news-reset')?.addEventListener('click', () => {
    state = { period: 'all', q: '', cat: '', date: '' };
    const qEl = el('#news-q');
    const dateEl = el('#news-date');
    if (qEl) qEl.value = '';
    if (dateEl) dateEl.value = '';
    renderTabsAndSelects();
    renderStories();
  });
}

function renderAll() {
  applyStaticCopy();
  renderTabsAndSelects();
  renderStories();
}

async function init() {
  applyStaticCopy();
  wireControls();
  try {
    const [recaps, clubs] = await Promise.all([loadRecaps(), api.getClubs()]);
    const clubsById = new Map((clubs || []).map(c => [c.clubId, c]));
    items = (recaps || []).map(r => {
      const club = clubsById.get(r.clubId);
      const loc = club?.schedules?.[0]?.location || {};
      const place = loc.municipality && loc.municipality !== 'München'
        ? loc.municipality
        : (loc.district || 'München');
      return {
        ...r,
        clubName: club?.name || '',
        category: club?.category || '',
        place
      };
    });
    renderAll();
  } catch (err) {
    el('#news-count').textContent = dict().loadErr;
    el('#news-list').innerHTML = `<div class="news-empty">${e(err.message)}</div>`;
  }
}

onLangChange(() => renderAll());
init();
