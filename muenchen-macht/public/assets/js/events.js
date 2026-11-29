// Redesigned Events page: 5 event-focused dropdown filters, DE/EN language
// support, and a full-width paper folder switching between List and Map views.
import { api } from './api.js';
import { escapeHtml as e } from './utils.js';
import { safeImageUrl } from './club-shared.js';
import { getLang, onLangChange } from './i18n.js';

const $ = s => document.querySelector(s);
const root = $('#ev-filters');

const COPY = {
  de: {
    pageTitle: 'Veranstaltungen · München Macht',
    eyebrow: 'München Macht · Veranstaltungen',
    title: 'Heute & bald in deiner Nachbarschaft',
    intro: 'Turniere, Jugendkonzerte, Repair-Cafés und Tage der offenen Tür - lokale Vereine und Gruppen freuen sich über jeden Besuch und jede helfende Hand.',
    demoBadge: 'Demo-Daten',
    freeOnly: 'Kostenlos',
    helpersOnly: 'Helfer*innen willkommen',
    resetAll: 'Alle Filter zurücksetzen',
    listTab: 'Liste',
    mapTab: 'Karte',
    config: [
      ['when', 'Wann?', 'Alle Termine'],
      ['types', 'Art & Thema', 'Alle Themen'],
      ['places', 'Wo?', 'München & Region'],
      ['audience', 'Eintritt & Zielgruppe', 'Alle offen'],
      ['more', 'Suche & Sortierung', 'Optional']
    ],
    whenHeading: 'Wann möchtest du etwas unternehmen?',
    whenSub: 'Wähle einen Zeitraum oder grenze nach Datum ein.',
    whenOpts: [
      ['', 'Alle kommenden Termine'],
      ['soon', 'Heute & nächste 48 Std.'],
      ['week', 'Diese Woche (7 Tage)'],
      ['month', 'Diesen Monat (30 Tage)'],
      ['weekend', 'Am Wochenende (Sa & So)']
    ],
    dateFrom: 'Ab Datum',
    dateTo: 'Bis Datum',
    typesHeading: 'Art der Veranstaltung',
    typesSub: 'Mehrfachauswahl möglich.',
    catLabels: {
      Arts: 'Konzert, Chor & Bühne',
      Sports: 'Turniere & Mitmach-Sport',
      Volunteering: 'Ehrenamt & Anpacken',
      Community: 'Nachbarschaft & Repair-Café',
      Civic: 'Tag der offenen Tür & Zivilschutz'
    },
    placesHeading: 'Stadtteile & Gemeinden',
    placesSub: 'Wähle München oder das Umland.',
    placesPlaceholder: 'Stadtteil oder Gemeinde suchen',
    placesEmpty: 'Kein passender Ort gefunden.',
    munichLabel: 'München',
    regionLabel: 'Umland & Region',
    audHeading: 'Eintritt & für wen?',
    audSub: 'Finde passende und bezahlbare Veranstaltungen.',
    priceTitle: 'Eintritt',
    priceOpts: [
      ['', 'Beliebig'],
      ['0', 'Kostenlos (0 €)'],
      ['5', 'Bis 5 €'],
      ['10', 'Bis 10 €']
    ],
    ageTitle: 'Zielgruppe',
    ageOpts: [
      ['', 'Alle Generationen'],
      ['kids', 'Kinder & Familien'],
      ['teens', 'Jugendliche'],
      ['adults', 'Erwachsene']
    ],
    moreHeading: 'Suche & weitere Optionen',
    searchPlaceholder: 'Titel, Ort, Verein suchen…',
    sortTitle: 'Sortierung',
    sortOpts: [
      ['date', 'Nächste zuerst'],
      ['price', 'Günstigste zuerst'],
      ['title', 'A–Z']
    ],
    reset: 'Zurücksetzen',
    apply: 'Anwenden',
    selectedCount: (n) => `${n} ausgewählt`,
    placesCount: (n) => `${n} ${n === 1 ? 'Ort' : 'Orte'}`,
    activeCount: (n) => `${n} aktiv`,
    countOne: '1 Veranstaltung',
    countMany: (n) => `${n} Veranstaltungen`,
    free: 'Kostenlos',
    helperBadge: 'Helfer*innen willkommen',
    seatsLeft: (n) => `ca. ${n} Plätze frei`,
    visitClub: 'Zum Verein →',
    timeSuffix: ' Uhr',
    walkMin: (m) => `${m} Min. Fußweg`,
    empty: 'Keine Veranstaltungen passen zu diesen Filtern. Entferne einzelne Filter, um mehr zu sehen.',
    legendEvent: 'Veranstaltung',
    legendHelper: 'Helfer*innen willkommen',
    legendSelected: 'Ausgewählter Ort',
    legendHint: 'Klicke eine Markierung an, um Events mit Bild darunter anzuzeigen',
    mapPrompt: 'Klicke auf eine Markierung auf der Karte, um die Veranstaltungen an diesem Ort mit Bild und Details anzuzeigen.',
    mapEmpty: 'Für die aktuelle Auswahl gibt es keine Veranstaltungen auf der Karte.',
    eventsHere: (n) => (n === 1 ? '1 Veranstaltung an diesem Ort' : `${n} Veranstaltungen an diesem Ort`),
    offlineBadge: 'Offline-Kartenansicht (schematisch)',
    loadErr: 'Veranstaltungen konnten nicht geladen werden'
  },
  en: {
    pageTitle: 'Events · München Macht',
    eyebrow: 'München Macht · Events',
    title: 'Tonight & soon in your neighborhood',
    intro: 'Tournaments, youth concerts, repair cafés, and open days - local clubs and groups welcome every visitor and helping hand.',
    demoBadge: 'Demo data',
    freeOnly: 'Free entry',
    helpersOnly: 'Helpers welcome',
    resetAll: 'Reset all filters',
    listTab: 'List',
    mapTab: 'Map',
    config: [
      ['when', 'When?', 'Any date'],
      ['types', 'Type & Topic', 'All topics'],
      ['places', 'Where?', 'Munich & region'],
      ['audience', 'Admission & Audience', 'Open to all'],
      ['more', 'Search & Sort', 'Optional']
    ],
    whenHeading: 'When would you like to go?',
    whenSub: 'Pick a time window or choose custom dates.',
    whenOpts: [
      ['', 'All upcoming events'],
      ['soon', 'Today & next 48 hrs'],
      ['week', 'This week (7 days)'],
      ['month', 'This month (30 days)'],
      ['weekend', 'Weekends (Sat & Sun)']
    ],
    dateFrom: 'From date',
    dateTo: 'To date',
    typesHeading: 'Event category',
    typesSub: 'Select one or multiple categories.',
    catLabels: {
      Arts: 'Concerts, Choir & Stage',
      Sports: 'Tournaments & Open Sports',
      Volunteering: 'Volunteering & Action',
      Community: 'Neighborhood & Repair Café',
      Civic: 'Open Days & Civic'
    },
    placesHeading: 'Districts & municipalities',
    placesSub: 'Choose Munich neighborhoods or surrounding towns.',
    placesPlaceholder: 'Search district or town',
    placesEmpty: 'No matching location found.',
    munichLabel: 'Munich',
    regionLabel: 'Surrounding region',
    audHeading: 'Admission & audience',
    audSub: 'Filter by entry fee and age group.',
    priceTitle: 'Admission',
    priceOpts: [
      ['', 'Any price'],
      ['0', 'Free (€0)'],
      ['5', 'Up to €5'],
      ['10', 'Up to €10']
    ],
    ageTitle: 'Audience',
    ageOpts: [
      ['', 'All ages'],
      ['kids', 'Kids & families'],
      ['teens', 'Teens'],
      ['adults', 'Adults']
    ],
    moreHeading: 'Search & options',
    searchPlaceholder: 'Search title, venue, club…',
    sortTitle: 'Sort by',
    sortOpts: [
      ['date', 'Soonest first'],
      ['price', 'Cheapest first'],
      ['title', 'A–Z']
    ],
    reset: 'Reset',
    apply: 'Apply',
    selectedCount: (n) => `${n} selected`,
    placesCount: (n) => `${n} ${n === 1 ? 'area' : 'areas'}`,
    activeCount: (n) => `${n} active`,
    countOne: '1 event',
    countMany: (n) => `${n} events`,
    free: 'Free',
    helperBadge: 'Helpers welcome',
    seatsLeft: (n) => `~${n} spots`,
    visitClub: 'Visit club →',
    timeSuffix: '',
    walkMin: (m) => `${m} min walk`,
    empty: 'No events match these filters. Try clearing one or more filters.',
    legendEvent: 'Community event',
    legendHelper: 'Helpers welcome',
    legendSelected: 'Selected location',
    legendHint: 'Click any marker to preview events with photos below',
    mapPrompt: 'Click a marker on the map to view the events happening at that location with photos and details below.',
    mapEmpty: 'No events match the current filters.',
    eventsHere: (n) => (n === 1 ? '1 event at this location' : `${n} events at this location`),
    offlineBadge: 'Offline schematic map view',
    loadErr: 'Could not load events'
  }
};

const CAT_ORDER = ['Arts', 'Sports', 'Volunteering', 'Community', 'Civic'];

const fresh = () => ({
  when: '',
  dateFrom: '',
  dateTo: '',
  types: new Set(),
  places: new Set(),
  price: '',
  age: '',
  q: '',
  club: '',
  helpers: false,
  sort: 'date'
});

let f = fresh();
let allEvents = [];
let clubsById = new Map();
let filteredEvents = [];
let clusters = [];
let activeView = 'list';
let selectedClusterKey = '';
let panel = '';
let locationGroups = [];
let globalWired = false;
let leafletMap = null;
let markerLayer = null;
let markerMap = new Map();

const dict = () => COPY[getLang()] || COPY.de;

function enrichEvents(rawEvents, clubs) {
  clubsById = new Map((clubs || []).map(c => [c.clubId, c]));
  return (rawEvents || []).map(ev => {
    const club = clubsById.get(ev.clubId);
    const fallbackLoc = club?.schedules?.[0]?.location || {};
    const municipality = ev.municipality || fallbackLoc.municipality || 'München';
    const district = ev.district || fallbackLoc.district || municipality;
    const areaKey = municipality === 'München' ? 'munich' : 'region';
    const placeLabel = municipality === 'München' ? district : municipality;
    const lat = typeof ev.lat === 'number' ? ev.lat : fallbackLoc.lat;
    const lng = typeof ev.lng === 'number' ? ev.lng : fallbackLoc.lng;
    const helpersWelcome = Boolean(ev.helpersWelcome || (ev.tags || []).includes('helpers-welcome') || ev.category === 'Volunteering');
    return {
      ...ev,
      clubName: club?.name || '',
      municipality,
      district,
      areaKey,
      placeLabel,
      placeKey: `${areaKey}:${placeLabel}`,
      address: ev.address || fallbackLoc.address || '',
      transit: ev.transit || fallbackLoc.transit || null,
      lat,
      lng,
      ageGroup: ev.ageGroup || 'all-ages',
      helpersWelcome
    };
  });
}

function applyStaticCopy() {
  const c = dict();
  document.title = c.pageTitle;
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const key = node.getAttribute('data-i18n');
    if (key in c && typeof c[key] === 'string') {
      node.textContent = c[key];
    }
  });
}

function positionPanel(panelEl) {
  if (!panelEl || panelEl.hidden) return;
  panelEl.style.left = '';
  panelEl.style.right = '';
  panelEl.style.transform = '';
  const pad = 16;
  const vw = document.documentElement.clientWidth || window.innerWidth;
  const rect = panelEl.getBoundingClientRect();
  if (rect.width >= vw - pad * 2) {
    panelEl.style.transform = `translateX(${Math.round(pad - rect.left)}px)`;
    return;
  }
  let shift = 0;
  if (rect.right > vw - pad) shift = (vw - pad) - rect.right;
  if (rect.left + shift < pad) shift = pad - rect.left;
  if (shift !== 0) panelEl.style.transform = `translateX(${Math.round(shift)}px)`;
}

function buildLocationGroups() {
  const munichSet = new Set();
  const regionSet = new Set();
  for (const ev of allEvents) {
    if (ev.areaKey === 'munich') munichSet.add(ev.placeLabel);
    else regionSet.add(ev.placeLabel);
  }
  const c = dict();
  const groups = [];
  if (munichSet.size) {
    groups.push({
      id: 'munich',
      title: c.munichLabel,
      items: [...munichSet].sort((a, b) => a.localeCompare(b, 'de')).map(p => ({ key: `munich:${p}`, title: p }))
    });
  }
  if (regionSet.size) {
    groups.push({
      id: 'region',
      title: c.regionLabel,
      items: [...regionSet].sort((a, b) => a.localeCompare(b, 'de')).map(p => ({ key: `region:${p}`, title: p }))
    });
  }
  return groups;
}

function buildFilters() {
  applyStaticCopy();
  const c = dict();
  const prevPanel = panel;
  locationGroups = buildLocationGroups();

  const radioHtml = (name, opts) => opts
    .map(([v, label]) => `<label class="mm-option"><input type="radio" name="${name}" value="${e(v)}">${e(label)}</label>`)
    .join('');

  const placeTreeHtml = locationGroups.map(g => {
    const keys = e(JSON.stringify(g.items.map(i => i.key)));
    const branchId = `ev-loc-${g.id}`;
    return `
      <div class="mm-tree" data-loc-group="${g.id}">
        <div class="mm-tree-row">
          <label><input type="checkbox" data-loc-keys="${keys}"><span>${e(g.title)}</span></label>
          <button type="button" data-expand="${branchId}" aria-controls="${branchId}" aria-expanded="true">⌃</button>
        </div>
        <div class="mm-children" id="${branchId}">
          ${g.items.map(item => `
            <div class="mm-tree-row" data-loc-item="${e(item.title.toLowerCase())}">
              <label><input type="checkbox" data-place-key="${e(item.key)}"><span>${e(item.title)}</span></label>
            </div>`).join('')}
        </div>
      </div>`;
  }).join('');

  const contents = {
    when: `<h3>${e(c.whenHeading)}</h3>
      <p>${e(c.whenSub)}</p>
      ${radioHtml('when', c.whenOpts)}
      <div class="ev-date-row">
        <label>${e(c.dateFrom)}<input type="date" id="ev-date-from"></label>
        <label>${e(c.dateTo)}<input type="date" id="ev-date-to"></label>
      </div>`,
    types: `<h3>${e(c.typesHeading)}</h3>
      <p>${e(c.typesSub)}</p>
      ${CAT_ORDER.map(cat => `
        <label class="mm-option"><input type="checkbox" data-type="${cat}">${e(c.catLabels[cat] || cat)}</label>`).join('')}`,
    places: `<h3>${e(c.placesHeading)}</h3>
      <p>${e(c.placesSub)}</p>
      <input type="search" id="ev-loc-search" placeholder="${e(c.placesPlaceholder)}" aria-label="${e(c.placesPlaceholder)}">
      <div class="mm-scroll" id="ev-loc-tree">${placeTreeHtml}</div>
      <p class="mm-empty-search" id="ev-loc-empty" hidden>${e(c.placesEmpty)}</p>`,
    audience: `<h3>${e(c.audHeading)}</h3>
      <p>${e(c.audSub)}</p>
      <div class="mm-extra-title">${e(c.priceTitle)}</div>
      ${radioHtml('price', c.priceOpts)}
      <div class="mm-extra-title">${e(c.ageTitle)}</div>
      ${radioHtml('age', c.ageOpts)}`,
    more: `<h3>${e(c.moreHeading)}</h3>
      <input type="search" id="ev-q" placeholder="${e(c.searchPlaceholder)}" aria-label="${e(c.searchPlaceholder)}">
      <label class="mm-option"><input type="checkbox" id="ev-helpers-panel">${e(c.helpersOnly)}</label>
      <div class="mm-extra-title">${e(c.sortTitle)}</div>
      <select id="ev-sort" aria-label="${e(c.sortTitle)}">
        ${c.sortOpts.map(([v, label]) => `<option value="${v}">${e(label)}</option>`).join('')}
      </select>`
  };

  root.innerHTML = c.config.map(([k, title]) => `
    <div class="mm-filter">
      <button type="button" class="mm-trigger" data-panel="${k}" aria-expanded="false" aria-controls="ev-panel-${k}">
        <strong>${e(title)}</strong>
        <span class="mm-chevron" aria-hidden="true">⌄</span>
        <span data-summary="${k}"></span>
      </button>
      <section class="mm-panel" id="ev-panel-${k}" hidden>
        ${contents[k]}
        <div class="mm-actions">
          <button type="button" class="mm-link" data-clear="${k}">${e(c.reset)}</button>
          <button type="button" class="mm-primary" data-close>${e(c.apply)}</button>
        </div>
      </section>
    </div>`).join('');

  wireDynamicFilterInputs();
  if (!globalWired) {
    wireOnce();
    globalWired = true;
  }
  updateAll();
  if (prevPanel) openPanel(prevPanel);
}

function openPanel(k) {
  panel = k;
  root.querySelectorAll('[data-panel]').forEach(b =>
    b.setAttribute('aria-expanded', String(b.dataset.panel === k))
  );
  root.querySelectorAll('.mm-panel').forEach(p => {
    const show = p.id === `ev-panel-${k}`;
    p.hidden = !show;
    if (show) positionPanel(p);
  });
}

function clearFilter(k) {
  if (k === 'when') {
    f.when = '';
    f.dateFrom = '';
    f.dateTo = '';
  } else if (k === 'types') {
    f.types.clear();
  } else if (k === 'places') {
    f.places.clear();
  } else if (k === 'audience') {
    f.price = '';
    f.age = '';
  } else if (k === 'more') {
    f.q = '';
    f.club = '';
    f.helpers = false;
    f.sort = 'date';
  }
  updateAll();
}

function matchesEvent(ev) {
  const start = new Date(ev.startsAt);
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());

  if (f.when) {
    const diffDays = (start - startOfToday) / (1000 * 60 * 60 * 24);
    if (f.when === 'soon' && (diffDays < 0 || diffDays > 2.5)) return false;
    if (f.when === 'week' && (diffDays < 0 || diffDays > 7.5)) return false;
    if (f.when === 'month' && (diffDays < 0 || diffDays > 31)) return false;
    if (f.when === 'weekend') {
      const dow = start.getDay();
      if (dow !== 0 && dow !== 6) return false;
    }
  }

  if (f.dateFrom && start < new Date(`${f.dateFrom}T00:00:00`)) return false;
  if (f.dateTo && start > new Date(`${f.dateTo}T23:59:59`)) return false;

  if (f.types.size && !f.types.has(ev.category)) return false;
  if (f.places.size && !f.places.has(ev.placeKey)) return false;

  if (f.price !== '') {
    const maxP = Number(f.price);
    if (typeof ev.price !== 'number' || ev.price > maxP) return false;
  }

  if (f.age) {
    if (ev.ageGroup !== f.age && ev.ageGroup !== 'all-ages') return false;
  }

  if (f.helpers && !ev.helpersWelcome) return false;
  if (f.club && ev.clubId !== f.club) return false;

  if (f.q) {
    const hay = `${ev.title} ${ev.summary} ${ev.venue} ${ev.district} ${ev.municipality} ${ev.clubName} ${(ev.tags || []).join(' ')}`.toLowerCase();
    if (!hay.includes(f.q.toLowerCase())) return false;
  }

  return true;
}

function formatEventDate(iso, lang) {
  const locale = lang === 'de' ? 'de-DE' : 'en-GB';
  const dt = new Date(iso);
  const datePart = dt.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short' });
  const timePart = dt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  return { datePart, timePart };
}

function clusterEvents(list) {
  const map = new Map();
  for (const ev of list) {
    if (typeof ev.lat !== 'number' || typeof ev.lng !== 'number') continue;
    const key = `${ev.lat.toFixed(4)},${ev.lng.toFixed(4)}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        lat: ev.lat,
        lng: ev.lng,
        venue: ev.venue || ev.placeLabel,
        address: ev.address || ev.placeLabel,
        placeLabel: ev.placeLabel,
        items: []
      });
    }
    map.get(key).items.push(ev);
  }
  return [...map.values()];
}

function syncControls() {
  const c = dict();

  root.querySelectorAll('input[type=radio]').forEach(b => {
    b.checked = f[b.name] === b.value;
  });
  root.querySelectorAll('[data-type]').forEach(b => {
    b.checked = f.types.has(b.dataset.type);
  });
  root.querySelectorAll('[data-place-key]').forEach(b => {
    b.checked = f.places.has(b.dataset.placeKey);
  });
  root.querySelectorAll('[data-loc-keys]').forEach(b => {
    const keys = JSON.parse(b.dataset.locKeys);
    const n = keys.filter(k => f.places.has(k)).length;
    b.checked = n === keys.length && keys.length > 0;
    b.indeterminate = n > 0 && n < keys.length;
  });

  const fromEl = $('#ev-date-from');
  const toEl = $('#ev-date-to');
  const qEl = $('#ev-q');
  const sortEl = $('#ev-sort');
  const helperPanelEl = $('#ev-helpers-panel');
  if (fromEl) fromEl.value = f.dateFrom;
  if (toEl) toEl.value = f.dateTo;
  if (qEl && document.activeElement !== qEl) qEl.value = f.q;
  if (sortEl) sortEl.value = f.sort;
  if (helperPanelEl) helperPanelEl.checked = f.helpers;

  const freeQuick = $('#ev-free');
  const helperQuick = $('#ev-helpers');
  if (freeQuick) freeQuick.checked = f.price === '0';
  if (helperQuick) helperQuick.checked = f.helpers;

  const whenLabel = c.whenOpts.find(([v]) => v === f.when)?.[1] || '';
  const dateRangeLabel = f.dateFrom || f.dateTo ? `${f.dateFrom || '…'} – ${f.dateTo || '…'}` : '';
  const audCount = Number(f.price !== '') + Number(Boolean(f.age));
  const moreCount = Number(Boolean(f.q)) + Number(f.helpers) + Number(f.sort !== 'date') + Number(Boolean(f.club));

  const summaries = {
    when: dateRangeLabel || (f.when ? whenLabel : ''),
    types: f.types.size ? c.selectedCount(f.types.size) : '',
    places: f.places.size ? c.placesCount(f.places.size) : '',
    audience: audCount ? c.activeCount(audCount) : '',
    more: moreCount ? c.activeCount(moreCount) : ''
  };

  for (const [k, , fallback] of c.config) {
    const sumEl = root.querySelector(`[data-summary=${k}]`);
    const trigEl = root.querySelector(`[data-panel=${k}]`);
    if (sumEl) sumEl.textContent = summaries[k] || fallback;
    if (trigEl) trigEl.classList.toggle('is-active', Boolean(summaries[k]));
  }

  const chips = [];
  if (summaries.when) chips.push(['when', summaries.when]);
  if (f.types.size) chips.push(['types', [...f.types].map(k => c.catLabels[k] || k).join(', ')]);
  if (f.places.size) chips.push(['places', summaries.places]);
  if (f.price !== '') {
    const pl = c.priceOpts.find(([v]) => v === f.price)?.[1] || f.price;
    chips.push(['audience', pl]);
  }
  if (f.age) {
    const al = c.ageOpts.find(([v]) => v === f.age)?.[1] || f.age;
    chips.push(['audience', al]);
  }
  if (f.helpers) chips.push(['more', c.helpersOnly]);
  if (f.q) chips.push(['more', `„${f.q}“`]);

  $('#ev-chips').innerHTML = chips
    .map(([k, label]) => `<button type="button" class="mm-chip" data-remove="${k}">${e(label)} ×</button>`)
    .join('');

  $('#ev-tab-list-label').textContent = c.listTab;
  $('#ev-tab-map-label').textContent = c.mapTab;
  $('#ev-tab-list-count').textContent = String(filteredEvents.length);
  $('#ev-tab-map-count').textContent = String(clusters.length);

  const legend = $('#ev-map-legend');
  if (legend) {
    legend.innerHTML = `
      <span class="mm-legend-item"><span class="mm-legend-dot mm-legend-dot--coral"></span>${e(c.legendEvent)}</span>
      <span class="mm-legend-item"><span class="mm-legend-dot mm-legend-dot--ochre"></span>${e(c.legendHelper)}</span>
      <span class="mm-legend-item"><span class="mm-legend-dot mm-legend-dot--selected"></span>${e(c.legendSelected)}</span>
      <span style="margin-left:auto">${e(c.legendHint)}</span>`;
  }
}

function renderList() {
  const lang = getLang();
  const c = dict();

  $('#ev-count').textContent = filteredEvents.length === 1
    ? c.countOne
    : c.countMany(filteredEvents.length);

  $('#ev-results').innerHTML = filteredEvents.length
    ? filteredEvents.map(ev => {
        const { datePart, timePart } = formatEventDate(ev.startsAt, lang);
        const endPart = formatEventDate(ev.endsAt, lang).timePart;
        const priceLabel = ev.price === 0 ? c.free : `${ev.price} ${ev.currency || 'EUR'}`;
        const imgSrc = safeImageUrl(ev.image) || '/assets/img/club-fallback.svg';
        const clubHref = ev.clubId ? `/club.html?id=${encodeURIComponent(ev.clubId)}` : '';
        const transitText = ev.transit
          ? `${ev.transit.line} ${ev.transit.stop} (${c.walkMin(ev.transit.walkMinutes)})`
          : '';
        const placeLine = ev.municipality !== 'München'
          ? `${ev.venue} · ${ev.municipality}`
          : `${ev.venue} · ${ev.district}`;

        return `
          <article class="ev-card">
            <div class="ev-card__media">
              <img class="ev-card__img" src="${e(imgSrc)}" alt="${e(ev.title)}" loading="lazy"
                   onerror="this.src='/assets/img/club-fallback.svg'">
              <span class="ev-card__date-pill">${e(datePart)} · ${e(timePart)}${e(c.timeSuffix)}</span>
              <span class="ev-card__price-pill${ev.price === 0 ? ' ev-card__price-pill--free' : ''}">${e(priceLabel)}</span>
            </div>
            <div class="ev-card__body">
              <div class="ev-card__tags">
                <span class="ev-tag">${e(c.catLabels[ev.category] || ev.category)}</span>
                ${ev.helpersWelcome ? `<span class="ev-tag ev-tag--helper">${e(c.helperBadge)}</span>` : ''}
                ${ev.municipality !== 'München' ? `<span class="ev-tag ev-tag--region">${e(ev.municipality)}</span>` : ''}
              </div>
              <h3>${e(ev.title)}</h3>
              <p class="ev-card__summary">${e(ev.summary)}</p>
              <div class="ev-card__meta">
                <span>◷ ${e(datePart)} · ${e(timePart)}–${e(endPart)}${e(c.timeSuffix)}</span>
                <span>⌖ ${e(placeLine)}${transitText ? ` · ${e(transitText)}` : ''}</span>
              </div>
              <div class="ev-card__foot">
                <span class="ev-card__club">${e(ev.clubName || ev.venue)}</span>
                ${clubHref ? `<a class="ev-card__link" href="${clubHref}">${e(c.visitClub)}</a>` : ''}
              </div>
            </div>
          </article>`;
      }).join('')
    : `<p class="mm-empty">${e(c.empty)}</p>`;
}

/* ===== Map tab (Leaflet + interactive SVG offline fallback) ===== */
function makePinIcon(cluster, isSelected) {
  const hasHelper = cluster.items.some(ev => ev.helpersWelcome);
  const count = cluster.items.length;
  const cls = `mm-pin${hasHelper ? ' mm-pin--helper' : ''}${isSelected ? ' is-selected' : ''}`;
  return window.L.divIcon({
    className: 'mm-pin-wrap',
    html: `<div class="${cls}"><span>${count > 1 ? count : '•'}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30]
  });
}

function renderMapDetail() {
  const host = $('#ev-map-detail');
  if (!host) return;
  const lang = getLang();
  const c = dict();

  if (!clusters.length) {
    host.innerHTML = `<div class="mm-map-prompt">${e(c.mapEmpty)}</div>`;
    return;
  }

  const cluster = clusters.find(cl => cl.key === selectedClusterKey);
  if (!cluster) {
    host.innerHTML = `<div class="mm-map-prompt">${e(c.mapPrompt)}</div>`;
    return;
  }

  host.innerHTML = `
    <div class="mm-map-detail-head">
      <div>
        <h3>${e(cluster.venue)}</h3>
        <p>${e(cluster.address)} · ${e(c.eventsHere(cluster.items.length))}</p>
      </div>
    </div>
    <div class="mm-map-cards">
      ${cluster.items.map(ev => {
        const { datePart, timePart } = formatEventDate(ev.startsAt, lang);
        const endPart = formatEventDate(ev.endsAt, lang).timePart;
        const priceLabel = ev.price === 0 ? c.free : `${ev.price} ${ev.currency || 'EUR'}`;
        const imgSrc = safeImageUrl(ev.image) || '/assets/img/club-fallback.svg';
        const clubHref = ev.clubId ? `/club.html?id=${encodeURIComponent(ev.clubId)}` : '';
        const transitText = ev.transit
          ? `${ev.transit.line} ${ev.transit.stop} (${c.walkMin(ev.transit.walkMinutes)})`
          : '';

        return `
          <article class="mm-map-card">
            <img class="mm-map-card__img" src="${e(imgSrc)}" alt="${e(ev.title)}" loading="lazy"
                 onerror="this.src='/assets/img/club-fallback.svg'">
            <div class="mm-map-card__body">
              <div class="ev-card__tags">
                <span class="ev-tag">${e(c.catLabels[ev.category] || ev.category)}</span>
                ${ev.helpersWelcome ? `<span class="ev-tag ev-tag--helper">${e(c.helperBadge)}</span>` : ''}
              </div>
              <h4>${e(ev.title)}</h4>
              <p class="mm-map-card__club">${e(ev.clubName || ev.venue)}</p>
              <p class="mm-map-card__meta">◷ ${e(datePart)} · ${e(timePart)}–${e(endPart)}${e(c.timeSuffix)}</p>
              ${transitText ? `<p class="mm-map-card__meta">⌖ ${e(transitText)}</p>` : ''}
              <div class="mm-map-card__foot">
                <span class="mm-status">${e(priceLabel)}</span>
                ${clubHref ? `<a href="${clubHref}">${e(c.visitClub)}</a>` : ''}
              </div>
            </div>
          </article>`;
      }).join('')}
    </div>`;
}

function selectCluster(key, scroll = false) {
  selectedClusterKey = key;
  if (leafletMap && window.L) {
    for (const cl of clusters) {
      const m = markerMap.get(cl.key);
      if (m) m.setIcon(makePinIcon(cl, cl.key === selectedClusterKey));
    }
  } else {
    renderSvgFallback();
  }
  renderMapDetail();
  if (scroll) $('#ev-map-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function renderLeafletMap(fit = true) {
  const canvas = $('#ev-map-canvas');
  if (!canvas || !window.L) return false;

  if (!leafletMap) {
    canvas.innerHTML = '';
    leafletMap = window.L.map(canvas, {
      center: [48.137, 11.576],
      zoom: 12,
      scrollWheelZoom: false
    });
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(leafletMap);
    markerLayer = window.L.layerGroup().addTo(leafletMap);
  }

  markerLayer.clearLayers();
  markerMap.clear();

  for (const cl of clusters) {
    const marker = window.L.marker([cl.lat, cl.lng], {
      icon: makePinIcon(cl, cl.key === selectedClusterKey),
      title: `${cl.venue} (${cl.items.length})`
    });
    marker.on('click', () => selectCluster(cl.key, true));
    marker.addTo(markerLayer);
    markerMap.set(cl.key, marker);
  }

  leafletMap.invalidateSize();
  if (fit && clusters.length) {
    const bounds = window.L.latLngBounds(clusters.map(cl => [cl.lat, cl.lng]));
    leafletMap.fitBounds(bounds, { padding: [44, 44], maxZoom: 14 });
  } else if (fit) {
    leafletMap.setView([48.137, 11.576], 11);
  }
  return true;
}

function renderSvgFallback() {
  const canvas = $('#ev-map-canvas');
  if (!canvas) return;
  const c = dict();
  const minLat = 48.05, maxLat = 48.42, minLng = 11.40, maxLng = 11.93;
  const W = 900, H = 460;
  const projX = lng => 40 + ((lng - minLng) / (maxLng - minLng)) * (W - 80);
  const projY = lat => H - 36 - ((lat - minLat) / (maxLat - minLat)) * (H - 72);

  const pins = clusters.map(cl => {
    const x = projX(cl.lng).toFixed(1);
    const y = projY(cl.lat).toFixed(1);
    const hasHelper = cl.items.some(ev => ev.helpersWelcome);
    const selected = cl.key === selectedClusterKey;
    const fill = selected ? '#103b46' : (hasHelper ? '#c88d2c' : '#c9624b');
    const r = selected ? 14 : 11;
    return `
      <g class="mm-svg-pin" data-cluster-key="${e(cl.key)}" role="button" tabindex="0" aria-label="${e(cl.venue)}">
        <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="2.5"></circle>
        <text x="${x}" y="${Number(y) + 4}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">${cl.items.length > 1 ? cl.items.length : '•'}</text>
      </g>`;
  }).join('');

  canvas.innerHTML = `
    <svg class="mm-svg-map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
      <rect width="${W}" height="${H}" fill="#f3ece6"></rect>
      <path d="M 190 460 C 260 360, 310 270, 390 190 C 460 120, 560 70, 680 0" fill="none" stroke="#c8dce2" stroke-width="14" stroke-linecap="round"></path>
      <circle cx="${projX(11.576).toFixed(1)}" cy="${projY(48.137).toFixed(1)}" r="88" fill="none" stroke="#decbc0" stroke-dasharray="6 6" stroke-width="2"></circle>
      <text x="${projX(11.576).toFixed(1)}" y="${(projY(48.137) + 4).toFixed(1)}" text-anchor="middle" fill="#6f5b52" font-size="13" font-weight="600">München</text>
      <text x="16" y="24" fill="#6f5b52" font-size="11">${e(c.offlineBadge)}</text>
      ${pins}
    </svg>`;

  canvas.querySelectorAll('[data-cluster-key]').forEach(el => {
    const pick = () => selectCluster(el.getAttribute('data-cluster-key'), true);
    el.addEventListener('click', pick);
    el.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        pick();
      }
    });
  });
}

function renderMap(fit = true) {
  if (!renderLeafletMap(fit)) renderSvgFallback();
  renderMapDetail();
}

function setView(view) {
  activeView = view === 'map' ? 'map' : 'list';
  const listTab = $('#ev-tab-list');
  const mapTab = $('#ev-tab-map');
  const listPanel = $('#ev-view-list');
  const mapPanel = $('#ev-view-map');

  listTab?.classList.toggle('is-active', activeView === 'list');
  mapTab?.classList.toggle('is-active', activeView === 'map');
  listTab?.setAttribute('aria-selected', String(activeView === 'list'));
  mapTab?.setAttribute('aria-selected', String(activeView === 'map'));
  if (listPanel) listPanel.hidden = activeView !== 'list';
  if (mapPanel) mapPanel.hidden = activeView !== 'map';

  if (activeView === 'map') {
    requestAnimationFrame(() => renderMap(true));
  }
}

function updateAll() {
  filteredEvents = allEvents.filter(matchesEvent).sort((a, b) =>
    f.sort === 'price' ? a.price - b.price
    : f.sort === 'title' ? a.title.localeCompare(b.title, 'de')
    : new Date(a.startsAt) - new Date(b.startsAt)
  );
  clusters = clusterEvents(filteredEvents);
  if (selectedClusterKey && !clusters.some(cl => cl.key === selectedClusterKey)) {
    selectedClusterKey = '';
  }

  syncControls();
  renderList();
  if (activeView === 'map') renderMap(true);
}

function wireDynamicFilterInputs() {
  $('#ev-date-from')?.addEventListener('change', ev => {
    f.dateFrom = ev.target.value;
    if (f.dateFrom) f.when = '';
    updateAll();
  });
  $('#ev-date-to')?.addEventListener('change', ev => {
    f.dateTo = ev.target.value;
    if (f.dateTo) f.when = '';
    updateAll();
  });
  $('#ev-q')?.addEventListener('input', ev => {
    f.q = ev.target.value.trim();
    updateAll();
  });
  $('#ev-sort')?.addEventListener('change', ev => {
    f.sort = ev.target.value;
    updateAll();
  });
  $('#ev-helpers-panel')?.addEventListener('change', ev => {
    f.helpers = ev.target.checked;
    updateAll();
  });

  $('#ev-loc-search')?.addEventListener('input', ev => {
    const q = ev.target.value.toLocaleLowerCase('de').trim();
    let visibleGroups = 0;
    root.querySelectorAll('[data-loc-group]').forEach(groupEl => {
      let visibleItems = 0;
      groupEl.querySelectorAll('[data-loc-item]').forEach(row => {
        const hit = !q || row.dataset.locItem.includes(q);
        row.hidden = !hit;
        if (hit) visibleItems++;
      });
      groupEl.hidden = visibleItems === 0;
      if (visibleItems > 0) visibleGroups++;
    });
    const emptyEl = $('#ev-loc-empty');
    if (emptyEl) emptyEl.hidden = visibleGroups > 0;
  });
}

function wireOnce() {
  root.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.panel) openPanel(panel === b.dataset.panel ? '' : b.dataset.panel);
    if (b.hasAttribute('data-close')) openPanel('');
    if (b.dataset.clear) clearFilter(b.dataset.clear);
    if (b.dataset.expand) {
      const target = document.getElementById(b.dataset.expand);
      if (target) {
        target.hidden = !target.hidden;
        b.setAttribute('aria-expanded', String(!target.hidden));
        b.textContent = target.hidden ? '⌄' : '⌃';
      }
    }
  });

  root.addEventListener('change', ev => {
    const b = ev.target;
    if (b.type === 'radio') {
      f[b.name] = b.value;
      if (b.name === 'when' && b.value) {
        f.dateFrom = '';
        f.dateTo = '';
      }
      updateAll();
    } else if (b.dataset.type) {
      if (b.checked) f.types.add(b.dataset.type);
      else f.types.delete(b.dataset.type);
      updateAll();
    } else if (b.dataset.placeKey) {
      if (b.checked) f.places.add(b.dataset.placeKey);
      else f.places.delete(b.dataset.placeKey);
      updateAll();
    } else if (b.dataset.locKeys) {
      for (const k of JSON.parse(b.dataset.locKeys)) {
        if (b.checked) f.places.add(k);
        else f.places.delete(k);
      }
      updateAll();
    }
  });

  $('#ev-free')?.addEventListener('change', ev => {
    f.price = ev.target.checked ? '0' : '';
    updateAll();
  });

  $('#ev-helpers')?.addEventListener('change', ev => {
    f.helpers = ev.target.checked;
    updateAll();
  });

  $('#ev-reset')?.addEventListener('click', () => {
    f = fresh();
    updateAll();
  });

  $('#ev-chips')?.addEventListener('click', ev => {
    const b = ev.target.closest('[data-remove]');
    if (b) clearFilter(b.dataset.remove);
  });

  $('#ev-view-tabs')?.addEventListener('click', ev => {
    const b = ev.target.closest('[data-view]');
    if (b) setView(b.dataset.view);
  });

  document.addEventListener('click', ev => {
    if (panel && !root.contains(ev.target)) openPanel('');
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && panel) {
      const b = root.querySelector(`[data-panel=${panel}]`);
      openPanel('');
      b?.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (panel) positionPanel($(`#ev-panel-${panel}`));
  });
}

async function init() {
  try {
    const [rawEvents, clubs] = await Promise.all([api.getEvents(), api.getClubs()]);
    allEvents = enrichEvents(rawEvents, clubs);

    // Honor legacy query params (?q=..., ?category=..., ?club=...)
    const params = new URLSearchParams(location.search);
    if (params.get('q')) f.q = params.get('q').trim();
    if (params.get('category')) f.types.add(params.get('category'));
    if (params.get('club')) f.club = params.get('club');

    buildFilters();
    onLangChange(() => buildFilters());
  } catch (err) {
    $('#ev-count').textContent = dict().loadErr;
    $('#ev-results').innerHTML = `<p class="mm-empty">${e(err.message)}</p>`;
  }
}

init();
