import { api } from './api.js';
import { escapeHtml as e } from './utils.js';
import { taxonomy, labels, districts, days, dayLabels } from './activity-taxonomy.js';
import { flatten, matches } from './activity-match.js';
import { getLang, onLangChange } from './i18n.js';

const $ = s => document.querySelector(s);
const root = $('#mm-filters');

// Redirect legacy links like /clubs.html#club-001 straight to the club profile.
function checkLegacyHash() {
  const id = location.hash.slice(1);
  if (/^club-\d+$/.test(id)) {
    location.replace(`/club.html?id=${encodeURIComponent(id)}`);
    return true;
  }
  return false;
}
window.addEventListener('hashchange', checkLegacyHash);

const UI = {
  de: {
    pageTitle: 'Mitmachen · München Macht',
    eyebrow: 'München Macht · Mit',
    title: 'Was passt in deinen Alltag?',
    intro: 'Entdecke regelmäßige Gruppen, Trainings und Treffen in München und Umgebung - nach Zeit, Alter, Ort und Verfügbarkeit, auch ohne festes Hobby.',
    demoBadge: 'Demo-Daten',
    openOnly: 'Nur freie Plätze',
    resetAll: 'Alle Filter zurücksetzen',
    dayLabels: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    ageNames: {
      kids: 'Kinder (0–12)',
      teens: 'Jugendliche (13–17)',
      adults: 'Erwachsene (18–64)',
      seniors: 'Senior*innen (65+)'
    },
    statusNames: {
      open: 'Freie Plätze',
      waitlist: 'Warteliste',
      closed: 'Keine Aufnahme',
      unknown: 'Verfügbarkeit anfragen'
    },
    config: [
      ['age', 'Für wen?', 'Alle Altersgruppen'],
      ['types', 'Aktivitäten', 'Alle Aktivitäten'],
      ['places', 'Wo?', 'München & Umgebung'],
      ['slots', 'Wann?', 'Jederzeit'],
      ['more', 'Weitere Filter', 'Optional']
    ],
    ageHeading: 'Altersgruppe auswählen',
    ageSub: 'Wähle eine Altersgruppe.',
    allAges: 'Alle Altersgruppen',
    typesHeading: 'Aktivitäten & Interessen',
    typesSub: 'Wähle ganze Bereiche oder einzelne Aktivitäten.',
    placesHeading: 'Stadtteile & Gemeinden',
    placesSub: 'Mehrfachauswahl möglich.',
    placesPlaceholder: 'Stadtteil oder Gemeinde suchen',
    placesAria: 'Ort suchen',
    placesEmpty: 'Kein passender Ort gefunden.',
    timeHeading: 'Wann hast du regelmäßig Zeit?',
    timeSub: 'Klicke oder ziehe über halbstündige Zeitfenster. Das gesamte Angebot muss hineinpassen.',
    presetTueEve: 'Dienstagabend',
    presetEvening: 'Werktags abends',
    presetWeekend: 'Wochenende',
    presetMorning: 'Vormittags',
    clearSelection: 'Auswahl löschen',
    moreHeading: 'Weitere Filter',
    availTitle: 'Verfügbarkeit',
    availAll: 'Alle Angebote',
    availOpen: 'Nur freie Plätze',
    availWaitlist: 'Warteliste',
    availClosed: 'Keine Aufnahme',
    availUnknown: 'Unbekannt',
    priceTitle: 'Kosten pro Monat',
    priceAria: 'Maximale Monatskosten',
    priceAny: 'Beliebig',
    priceFree: 'Kostenlos',
    priceUpTo: (v) => `Bis ${v} €`,
    extraTrial: 'Kostenloses Schnuppern',
    extraBeginner: 'Für Anfänger geeignet',
    extraEnglish: 'Englischsprachige Angebote',
    reset: 'Zurücksetzen',
    apply: 'Auswahl übernehmen',
    timeTotal: (hoursLabel, count) => `${hoursLabel} Stunden ausgewählt · ${count} Zeitfenster`,
    selectedCount: (n) => `${n} ausgewählt`,
    placesCount: (n) => `${n} ${n === 1 ? 'Gebiet' : 'Gebiete'}`,
    typesChip: (n) => `${n} ${n === 1 ? 'Aktivität' : 'Aktivitäten'}`,
    hoursUnit: 'Std.',
    moreActive: (n) => `${n} aktiv`,
    moreChip: (n) => `${n} weitere Filter`,
    removeAria: (t) => `${t} entfernen`,
    countOne: '1 passendes Angebot',
    countMany: (n) => `${n} passende Angebote`,
    openSpotsCap: (a, c) => `Freie Plätze (${a}/${c})`,
    openSpots: (a) => `Freie Plätze (${a})`,
    timeSuffix: ' Uhr',
    feeFallback: 'Kosten anfragen',
    trialTag: ' · Schnuppern möglich',
    viewDetails: 'Details & Kontakt →',
    empty: 'Keine passenden Angebote. Versuche, einzelne Filter zu entfernen.',
    loadErr: 'Angebote konnten nicht geladen werden',
    extraActivities: 'Weitere Aktivitäten'
  },
  en: {
    pageTitle: 'Activities · München Macht',
    eyebrow: 'München Macht · Participate',
    title: 'What fits your weekly schedule?',
    intro: 'Discover recurring groups, practices, and meetups in Munich and surrounding areas - by time, age, location, and availability, even without a specific hobby in mind.',
    demoBadge: 'Demo data',
    openOnly: 'Open spots only',
    resetAll: 'Reset all filters',
    dayLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    ageNames: {
      kids: 'Kids (0–12)',
      teens: 'Teens (13–17)',
      adults: 'Adults (18–64)',
      seniors: 'Seniors (65+)'
    },
    statusNames: {
      open: 'Open spots',
      waitlist: 'Waitlist',
      closed: 'Closed',
      unknown: 'Check availability'
    },
    config: [
      ['age', 'For whom?', 'All ages'],
      ['types', 'Activities', 'All activities'],
      ['places', 'Where?', 'Munich & region'],
      ['slots', 'When?', 'Any time'],
      ['more', 'More filters', 'Optional']
    ],
    ageHeading: 'Choose an age group',
    ageSub: 'Filter groups matching this age range.',
    allAges: 'All ages',
    typesHeading: 'Activities & interests',
    typesSub: 'Pick whole categories or individual activities (optional).',
    placesHeading: 'Districts & municipalities',
    placesSub: 'Select one or multiple areas.',
    placesPlaceholder: 'Search district or municipality',
    placesAria: 'Search location',
    placesEmpty: 'No matching location found.',
    timeHeading: 'When are you regularly free?',
    timeSub: 'Click or drag across 30-minute slots. The full group session must fit inside your selection.',
    presetTueEve: 'Tuesday evening',
    presetEvening: 'Weekday evenings',
    presetWeekend: 'Weekend',
    presetMorning: 'Mornings',
    clearSelection: 'Clear selection',
    moreHeading: 'More filters',
    availTitle: 'Availability',
    availAll: 'All groups',
    availOpen: 'Open spots only',
    availWaitlist: 'Waitlist',
    availClosed: 'Closed',
    availUnknown: 'Unknown',
    priceTitle: 'Monthly fee',
    priceAria: 'Maximum monthly fee',
    priceAny: 'Any price',
    priceFree: 'Free',
    priceUpTo: (v) => `Up to €${v}`,
    extraTrial: 'Free trial session',
    extraBeginner: 'Beginner-friendly',
    extraEnglish: 'English-friendly groups',
    reset: 'Reset',
    apply: 'Apply',
    timeTotal: (hoursLabel, count) => `${hoursLabel} hours selected · ${count} slots`,
    selectedCount: (n) => `${n} selected`,
    placesCount: (n) => `${n} ${n === 1 ? 'area' : 'areas'}`,
    typesChip: (n) => `${n} ${n === 1 ? 'activity' : 'activities'}`,
    hoursUnit: 'hrs',
    moreActive: (n) => `${n} active`,
    moreChip: (n) => `${n} more filters`,
    removeAria: (t) => `Remove ${t}`,
    countOne: '1 matching group',
    countMany: (n) => `${n} matching groups`,
    openSpotsCap: (a, c) => `Open spots (${a}/${c})`,
    openSpots: (a) => `Open spots (${a})`,
    timeSuffix: '',
    feeFallback: 'Fee on request',
    trialTag: ' · Free trial',
    viewDetails: 'Details & contact →',
    empty: 'No matching groups. Try clearing one or more filters.',
    loadErr: 'Could not load activities',
    extraActivities: 'More activities'
  }
};

const fresh = () => ({
  age: '',
  types: new Set(),
  places: new Set(),
  slots: new Set(),
  available: '',
  price: '',
  trial: false,
  beginner: false,
  english: false
});

let f = fresh();
let rows = [];
let panel = '';
let treeId = 0;
let locations = [];
let globalListenersWired = false;
let painting = false;
let paint = true;

const dict = () => UI[getLang()] || UI.de;

const change = () => {
  sync();
  render();
};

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

function node(title, children, kind) {
  const keys = children.flatMap(c => c.keys || [c.key]);
  return { title, children, keys, kind };
}

function leaf(title, key) {
  return { title, key, keys: [key] };
}

function tree(n, field) {
  const id = 'mm-tree-' + (++treeId);
  const keys = e(JSON.stringify(n.keys));
  return `<div class="mm-tree">
    <div class="mm-tree-row">
      <label><input type="checkbox" data-field="${field}" data-keys="${keys}"><span>${e(n.title)}</span></label>
      ${n.children ? `<button type="button" data-expand="${id}" aria-controls="${id}" aria-expanded="false" aria-label="${e(n.title)}">⌄</button>` : ''}
    </div>
    ${n.children ? `<div class="mm-children" id="${id}" hidden>${n.children.map(c => tree(c, field)).join('')}</div>` : ''}
  </div>`;
}

function radio(name, options) {
  return options
    .map(([v, t]) => `<label class="mm-option"><input type="radio" name="${name}" value="${e(v)}">${e(t)}</label>`)
    .join('');
}

const hm = i => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`;

function timeGrid(dLabels) {
  const header = `<div class="mm-day"></div>${dLabels.map(d => `<div class="mm-day">${d}</div>`).join('')}`;
  const gridRows = Array.from({ length: 48 }, (_, i) =>
    `<div class="mm-hour">${i % 2 === 0 ? hm(i) : ''}</div>` +
    dLabels.map((d, j) =>
      `<button type="button" class="mm-cell" data-slot="${j * 48 + i}" aria-pressed="false" aria-label="${d} ${hm(i)}" title="${d} ${hm(i)}–${hm(i + 1)}"></button>`
    ).join('')
  ).join('');
  return `<div class="mm-week" id="mm-week">${header}${gridRows}</div>`;
}

function formatTimeTotal() {
  const c = dict();
  const hours = f.slots.size / 2;
  const hoursLabel = Number.isInteger(hours)
    ? String(hours)
    : (getLang() === 'de' ? hours.toFixed(1).replace('.', ',') : hours.toFixed(1));
  return c.timeTotal(hoursLabel, f.slots.size);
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
    const shift = pad - rect.left;
    panelEl.style.transform = `translateX(${Math.round(shift)}px)`;
    return;
  }

  let shift = 0;
  if (rect.right > vw - pad) {
    shift = (vw - pad) - rect.right;
  }
  if (rect.left + shift < pad) {
    shift = pad - rect.left;
  }
  if (shift !== 0) {
    panelEl.style.transform = `translateX(${Math.round(shift)}px)`;
  }
}

function build() {
  applyStaticCopy();
  const c = dict();
  const prevPanel = panel;
  treeId = 0;

  const used = new Set(taxonomy.flatMap(cat => cat[1].flatMap(s => s[1])));
  const categories = taxonomy.map(([t, subs]) =>
    node(t, subs.map(([st, ds]) => node(st, ds.map(d => leaf(labels[d] || d, d)))))
  );
  const extra = [...new Set(rows.flatMap(r => r.disciplines))].filter(d => !used.has(d));
  if (extra.length) {
    categories.push(node(c.extraActivities, extra.map(d => leaf(labels[d] || d, d))));
  }

  const areas = new Map([['München', new Set(districts)]]);
  for (const r of rows) {
    if (!areas.has(r.area)) areas.set(r.area, new Set());
    areas.get(r.area).add(r.place);
  }
  locations = [...areas].map(([a, ps]) =>
    node(a, [...ps].sort((x, y) => x.localeCompare(y, 'de')).map(p => leaf(p, JSON.stringify([a, p]))))
  );

  const contents = {
    age: `<h3>${e(c.ageHeading)}</h3>
      <p>${e(c.ageSub)}</p>
      ${radio('age', [['', c.allAges], ...Object.entries(c.ageNames)])}`,
    types: `<h3>${e(c.typesHeading)}</h3>
      <p>${e(c.typesSub)}</p>
      <div class="mm-scroll">${categories.map(n => tree(n, 'types')).join('')}</div>`,
    places: `<h3>${e(c.placesHeading)}</h3>
      <p>${e(c.placesSub)}</p>
      <input type="search" id="mm-location-search" placeholder="${e(c.placesPlaceholder)}" aria-label="${e(c.placesAria)}">
      <div class="mm-scroll" id="mm-location-tree">${locations.map(n => tree(n, 'places')).join('')}</div>
      <p class="mm-empty-search" id="mm-location-empty" hidden>${e(c.placesEmpty)}</p>`,
    slots: `<h3>${e(c.timeHeading)}</h3>
      <p>${e(c.timeSub)}</p>
      <div class="mm-presets">
        <button type="button" class="mm-preset" data-preset="tue-evening">${e(c.presetTueEve)}</button>
        <button type="button" class="mm-preset" data-preset="evening">${e(c.presetEvening)}</button>
        <button type="button" class="mm-preset" data-preset="weekend">${e(c.presetWeekend)}</button>
        <button type="button" class="mm-preset" data-preset="morning">${e(c.presetMorning)}</button>
        <button type="button" class="mm-preset" data-clear="slots">${e(c.clearSelection)}</button>
      </div>
      ${timeGrid(c.dayLabels)}
      <p id="mm-time-total" style="margin-top:8px"></p>`,
    more: `<h3>${e(c.moreHeading)}</h3>
      <div class="mm-extra-title">${e(c.availTitle)}</div>
      ${radio('available', [
        ['', c.availAll],
        ['open', c.availOpen],
        ['waitlist', c.availWaitlist],
        ['closed', c.availClosed],
        ['unknown', c.availUnknown]
      ])}
      <div class="mm-extra-title">${e(c.priceTitle)}</div>
      <select id="mm-price" aria-label="${e(c.priceAria)}">
        <option value="">${e(c.priceAny)}</option>
        <option value="0">${e(c.priceFree)}</option>
        <option value="10">${e(c.priceUpTo(10))}</option>
        <option value="25">${e(c.priceUpTo(25))}</option>
        <option value="50">${e(c.priceUpTo(50))}</option>
      </select>
      ${[
        ['trial', c.extraTrial],
        ['beginner', c.extraBeginner],
        ['english', c.extraEnglish]
      ].map(([k, v]) => `<label class="mm-option"><input type="checkbox" data-extra="${k}">${e(v)}</label>`).join('')}`
  };

  root.innerHTML = c.config.map(([k, t]) => `
    <div class="mm-filter">
      <button type="button" class="mm-trigger" data-panel="${k}" aria-expanded="false" aria-controls="mm-panel-${k}">
        <strong>${e(t)}</strong>
        <span class="mm-chevron" aria-hidden="true">⌄</span>
        <span data-summary="${k}"></span>
      </button>
      <section class="mm-panel ${k === 'slots' ? 'mm-time' : ''}" id="mm-panel-${k}" hidden>
        ${contents[k]}
        <div class="mm-actions">
          <button type="button" class="mm-link" data-clear="${k}">${e(c.reset)}</button>
          <button type="button" class="mm-primary" data-close>${e(c.apply)}</button>
        </div>
      </section>
    </div>
  `).join('');

  wireDynamicNodes();
  if (!globalListenersWired) {
    wireOnce();
    globalListenersWired = true;
  }
  change();
  if (prevPanel) open(prevPanel);
}

function open(k) {
  panel = k;
  root.querySelectorAll('[data-panel]').forEach(b =>
    b.setAttribute('aria-expanded', String(b.dataset.panel === k))
  );
  root.querySelectorAll('.mm-panel').forEach(p => {
    const show = p.id === `mm-panel-${k}`;
    p.hidden = !show;
    if (show) positionPanel(p);
  });
  const week = $('#mm-week');
  if (k === 'slots' && week && !week.dataset.scrolled) {
    week.scrollTop = 16 * 19;
    week.dataset.scrolled = '1';
  }
}

function clear(k) {
  if (k === 'more') {
    Object.assign(f, { available: '', price: '', trial: false, beginner: false, english: false });
  } else if (f[k] instanceof Set) {
    f[k].clear();
  } else {
    f[k] = '';
  }
  change();
}

function sync() {
  const c = dict();

  root.querySelectorAll('[data-keys]').forEach(b => {
    const keys = JSON.parse(b.dataset.keys);
    const n = keys.filter(k => f[b.dataset.field].has(k)).length;
    b.checked = n === keys.length;
    b.indeterminate = n > 0 && n < keys.length;
  });

  root.querySelectorAll('input[type=radio]').forEach(b => {
    b.checked = f[b.name] === b.value;
  });
  root.querySelectorAll('[data-extra]').forEach(b => {
    b.checked = f[b.dataset.extra];
  });
  const priceEl = $('#mm-price');
  if (priceEl) priceEl.value = f.price;
  const openEl = $('#mm-open');
  if (openEl) openEl.checked = f.available === 'open';

  root.querySelectorAll('[data-slot]').forEach(b => {
    b.setAttribute('aria-pressed', String(f.slots.has(+b.dataset.slot)));
  });

  const more = Number(!!f.available) + Number(f.price !== '') + Number(f.trial) + Number(f.beginner) + Number(f.english);
  const activeDays = [...new Set([...f.slots].map(x => Math.floor(x / 48)))]
    .sort((a, b) => a - b)
    .map(d => c.dayLabels[d]);
  const hours = f.slots.size / 2;
  const hoursLabel = Number.isInteger(hours)
    ? String(hours)
    : (getLang() === 'de' ? hours.toFixed(1).replace('.', ',') : hours.toFixed(1));

  const summaries = {
    age: c.ageNames[f.age] || '',
    types: f.types.size ? c.selectedCount(f.types.size) : '',
    places: f.places.size ? c.placesCount(f.places.size) : '',
    slots: f.slots.size ? `${activeDays.join(', ')} · ${hoursLabel} ${c.hoursUnit}` : '',
    more: more ? c.moreActive(more) : ''
  };

  for (const [k, , fallback] of c.config) {
    const sumEl = root.querySelector(`[data-summary=${k}]`);
    const trigEl = root.querySelector(`[data-panel=${k}]`);
    if (sumEl) sumEl.textContent = summaries[k] || fallback;
    if (trigEl) trigEl.classList.toggle('is-active', Boolean(summaries[k]));
  }

  const timeTotal = $('#mm-time-total');
  if (timeTotal) timeTotal.textContent = formatTimeTotal();

  const chips = [];
  if (f.age) chips.push(['age', c.ageNames[f.age]]);
  if (f.types.size) chips.push(['types', c.typesChip(f.types.size)]);
  if (f.places.size) chips.push(['places', c.placesCount(f.places.size)]);
  if (f.slots.size) chips.push(['slots', summaries.slots]);
  if (more) chips.push(['more', c.moreChip(more)]);

  $('#mm-chips').innerHTML = chips
    .map(([k, t]) => `<button type="button" class="mm-chip" data-remove="${k}" aria-label="${e(c.removeAria(t))}">${e(t)} ×</button>`)
    .join('');
}

function formatLocationLabel(s) {
  const loc = s.location || {};
  const parts = [];
  if (loc.name) parts.push(loc.name);
  if (loc.district) {
    const region = loc.municipality && loc.municipality !== 'München' && loc.municipality !== loc.district
      ? `${loc.district} (${loc.municipality})`
      : loc.district;
    parts.push(region);
  } else if (loc.municipality) {
    parts.push(loc.municipality);
  }
  return parts.join(' · ');
}

function formatStatusLabel(availability) {
  const c = dict();
  const status = availability?.status || 'unknown';
  if (status === 'open' && typeof availability?.availablePlaces === 'number' && availability.availablePlaces > 0) {
    return typeof availability.capacity === 'number'
      ? c.openSpotsCap(availability.availablePlaces, availability.capacity)
      : c.openSpots(availability.availablePlaces);
  }
  return c.statusNames[status] || c.statusNames.unknown;
}

function render() {
  const c = dict();
  const list = rows.filter(r => matches(r, f));
  $('#mm-count').textContent = list.length === 1
    ? c.countOne
    : c.countMany(list.length);

  $('#mm-results').innerHTML = list.length
    ? list.map(({ club, s, disciplines }) => {
        const status = s.availability?.status || 'unknown';
        const dayIdx = days.indexOf(s.dayOfWeek);
        const dayText = dayIdx >= 0 ? c.dayLabels[dayIdx] : s.dayOfWeek;
        const feeText = club.membership?.feeMonthly || c.feeFallback;
        const trialText = (s.freeTrial ?? club.trial?.freeTrial) ? c.trialTag : '';
        return `<article class="mm-result" data-schedule-id="${e(s.id || '')}" data-club-id="${e(club.clubId)}">
          <div class="mm-category">${e(disciplines.map(d => labels[d] || d).join(' · '))}</div>
          <h3>${e(s.groupName)}</h3>
          <p>${e(club.name)}</p>
          <p>◷ ${e(dayText)} · ${e(s.startTime)}–${e(s.endTime)}${e(c.timeSuffix)}</p>
          <p>⌖ ${e(formatLocationLabel(s))}</p>
          <p>${e(feeText)}${e(trialText)}</p>
          <div class="mm-result-foot">
            <div class="mm-status ${e(status)}">${e(formatStatusLabel(s.availability))}</div>
            <a href="/club.html?id=${encodeURIComponent(club.clubId)}${s.id ? `&slot=${encodeURIComponent(s.id)}` : ''}">${e(c.viewDetails)}</a>
          </div>
        </article>`;
      }).join('')
    : `<p class="mm-empty">${e(c.empty)}</p>`;

  window.__mmLastFiltered = list;
  document.dispatchEvent(new CustomEvent('mm:activities-filtered', {
    detail: { results: list, filters: f }
  }));
}

function drawSlot(b) {
  if (!b || !b.matches('[data-slot]')) return;
  const n = +b.dataset.slot;
  if (paint) f.slots.add(n);
  else f.slots.delete(n);
  b.setAttribute('aria-pressed', String(paint));
  const timeTotal = $('#mm-time-total');
  if (timeTotal) timeTotal.textContent = formatTimeTotal();
}

function wireDynamicNodes() {
  const week = $('#mm-week');
  if (week) {
    week.addEventListener('pointerdown', ev => {
      const b = ev.target.closest('[data-slot]');
      if (!b || ev.button !== 0) return;
      ev.preventDefault();
      painting = true;
      paint = !f.slots.has(+b.dataset.slot);
      drawSlot(b);
    });

    week.addEventListener('pointerover', ev => {
      if (painting) drawSlot(ev.target.closest('[data-slot]'));
    });

    week.addEventListener('pointermove', ev => {
      if (!painting || ev.pointerType === 'mouse') return;
      const hit = document.elementFromPoint(ev.clientX, ev.clientY);
      drawSlot(hit?.closest?.('[data-slot]'));
    });
  }

  const searchEl = $('#mm-location-search');
  if (searchEl) {
    searchEl.addEventListener('input', ev => {
      const q = ev.target.value.toLocaleLowerCase('de').trim();
      const areaNodes = [...$('#mm-location-tree').children];
      let visibleCount = 0;
      areaNodes.forEach((n, i) => {
        const a = locations[i];
        const areaHit = a.title.toLocaleLowerCase('de').includes(q);
        const childHit = a.children.some(ch => ch.title.toLocaleLowerCase('de').includes(q));
        n.hidden = Boolean(q) && !areaHit && !childHit;
        if (!n.hidden) visibleCount++;

        const branch = n.querySelector('.mm-children');
        const toggle = n.querySelector('[data-expand]');
        if (q && !n.hidden && branch) {
          branch.hidden = false;
          if (toggle) {
            toggle.setAttribute('aria-expanded', 'true');
            toggle.textContent = '⌃';
          }
        }
        if (branch) {
          [...branch.children].forEach((ch, j) => {
            ch.hidden = Boolean(q) && !areaHit && !a.children[j].title.toLocaleLowerCase('de').includes(q);
          });
        }
      });
      const emptyEl = $('#mm-location-empty');
      if (emptyEl) emptyEl.hidden = visibleCount > 0;
    });
  }
}

function wireOnce() {
  root.addEventListener('click', ev => {
    const b = ev.target.closest('button');
    if (!b) return;
    if (b.dataset.panel) open(panel === b.dataset.panel ? '' : b.dataset.panel);
    if (b.hasAttribute('data-close')) open('');
    if (b.dataset.clear) clear(b.dataset.clear);
    if (b.dataset.expand) {
      const target = document.getElementById(b.dataset.expand);
      target.hidden = !target.hidden;
      b.setAttribute('aria-expanded', String(!target.hidden));
      b.textContent = target.hidden ? '⌄' : '⌃';
    }
    if (b.dataset.preset) {
      const ranges = b.dataset.preset === 'tue-evening'
        ? [1, 2, 36, 44]
        : b.dataset.preset === 'evening'
          ? [0, 5, 36, 44]
          : b.dataset.preset === 'weekend'
            ? [5, 7, 16, 36]
            : [0, 7, 16, 24];
      if (b.dataset.preset === 'tue-evening') f.slots.clear();
      for (let d = ranges[0]; d < ranges[1]; d++) {
        for (let i = ranges[2]; i < ranges[3]; i++) {
          f.slots.add(d * 48 + i);
        }
      }
      change();
    }
    if (b.dataset.slot && ev.detail === 0) {
      const n = +b.dataset.slot;
      if (f.slots.has(n)) f.slots.delete(n);
      else f.slots.add(n);
      change();
    }
  });

  root.addEventListener('change', ev => {
    const b = ev.target;
    if (b.dataset.keys) {
      for (const k of JSON.parse(b.dataset.keys)) {
        if (b.checked) f[b.dataset.field].add(k);
        else f[b.dataset.field].delete(k);
      }
    } else if (b.type === 'radio') {
      f[b.name] = b.value;
    } else if (b.dataset.extra) {
      f[b.dataset.extra] = b.checked;
    } else if (b.id === 'mm-price') {
      f.price = b.value;
    } else {
      return;
    }
    change();
  });

  const endPaint = () => {
    if (painting) {
      painting = false;
      change();
    }
  };
  window.addEventListener('pointerup', endPaint);
  window.addEventListener('pointercancel', endPaint);

  $('#mm-open').addEventListener('change', ev => {
    f.available = ev.target.checked ? 'open' : '';
    change();
  });

  $('#mm-reset').addEventListener('click', () => {
    f = fresh();
    const searchEl = $('#mm-location-search');
    if (searchEl && searchEl.value) {
      searchEl.value = '';
      searchEl.dispatchEvent(new Event('input'));
    }
    change();
  });

  $('#mm-chips').addEventListener('click', ev => {
    const b = ev.target.closest('[data-remove]');
    if (b) clear(b.dataset.remove);
  });

  document.addEventListener('click', ev => {
    if (panel && !root.contains(ev.target)) open('');
  });

  document.addEventListener('keydown', ev => {
    if (ev.key === 'Escape' && panel) {
      const b = root.querySelector(`[data-panel=${panel}]`);
      open('');
      b?.focus();
    }
  });

  window.addEventListener('resize', () => {
    if (panel) positionPanel($(`#mm-panel-${panel}`));
  });
}

if (!checkLegacyHash()) {
  try {
    rows = flatten(await api.getClubs());
    build();
    onLangChange(() => build());
  } catch (err) {
    $('#mm-count').textContent = dict().loadErr;
    $('#mm-results').textContent = err.message;
  }
}
