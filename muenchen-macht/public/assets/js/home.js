import { api } from './api.js';
import { el, escapeHtml, showError } from './utils.js';
import { getLang, onLangChange } from './i18n.js';

/* ===== Bilingual UI dictionary ===== */
const UI = {
  de: {
    pageTitle: 'München Macht · Gemeinschaft entdecken',
    heroEyebrow: 'Gemeinschaft in München & Region',
    heroTagline: 'Deine Stadt lebt vom Mitmachen. Mehr Gemeinschaft. Weniger Suchen.',
    heroLead: 'Finde regelmäßige Vereine, Jugendgruppen, Chöre und Ehrenamt nach deiner freien Zeit - ganz ohne vorher ein bestimmtes Hobby zu kennen.',
    heroCtaPrimary: 'Angebote entdecken',
    heroCtaSecondary: 'Veranstaltungen ansehen',
    scrollCue: 'Entdecken ↓',
    monthBannerMonth: 'Oktober',
    showAllSlots: (n) => `Alle ${n} Termine anzeigen`,
    showFewerSlots: 'Weniger anzeigen',
    sectionsNav: 'Abschnitte',
    discoverKicker: 'Mitmachen · ohne Interessenzwang',
    discoverTitle: 'Was kannst du z. B. Dienstagabend machen?',
    discoverLead: 'Sport, Chor, Ehrenamt und Nachbarschaft direkt nebeneinander - wähle einen Schnellfilter oder öffne den interaktiven Wochenplan.',
    discoverAllClubs: 'Erweiterte Suche & Wochenplan →',
    openFullDiscover: (n) => `Alle ${n} Angebote & Wochenplan-Filter öffnen →`,
    openFilteredDiscover: (n) => `Alle ${n} passenden Angebote auf Mitmachen ansehen →`,
    showingPreview: (shown, matched) => `Einblick: ${shown} von ${matched} passenden Gruppen-Terminen`,
    presetLabel: 'Schnellstart:',
    labelDay: 'Wochentag',
    labelTime: 'Tageszeit',
    labelAge: 'Für wen?',
    labelDistrict: 'Stadtteil',
    labelCategory: 'Bereich (optional)',
    resetFilters: 'Zurücksetzen',
    demoDataBadge: 'Demo-Daten',
    demoRecapsBadge: 'Demo-Rückblicke',
    allDays: 'Alle Tage',
    weekend: 'Wochenende (Sa & So)',
    allTimes: 'Jederzeit',
    morning: 'Vormittags (bis 12 Uhr)',
    afternoon: 'Nachmittags (12–17 Uhr)',
    evening: 'Abends (ab 17 Uhr)',
    allAgesOpt: 'Alle Altersgruppen',
    allDistricts: 'Alle Stadtteile',
    allCategories: 'Alle Bereiche',
    showingSlots: (n, total) => `${n} von ${total} regelmäßigen Gruppen-Terminen`,
    emptySlots: 'Für diese Kombination gibt es im Demo-Datensatz gerade keinen Treffer. Setze einen Filter zurück oder wähle einen anderen Tag.',
    viewGroup: 'Zum Angebot →',
    freeTrial: 'Kostenloses Kennenlernen',
    feeFallback: 'Beitrag auf Anfrage',
    walkMin: (m) => `${m} Min. Fußweg`,
    eventsKicker: 'Veranstaltungen · Heute & bald',
    eventsTitle: 'Lust auf ein lokales Event?',
    eventsLead: 'Turniere, Konzerte, Tage der offenen Tür und Mitmachaktionen - lokale Gruppen freuen sich über jeden Besuch und jede helfende Hand.',
    carouselHint: 'Maus über eine Karte bewegen zum Pausieren',
    seeAllEvents: 'Alle Veranstaltungen ansehen →',
    free: 'Kostenlos',
    newsKicker: 'Gute Nachrichten · Vereinsleben & Archiv',
    newsTitle: 'Was Menschen in deiner Stadt möglich machen',
    newsLead: 'Rückblicke auf Konzerte, Jugendturniere und Nachbarschaftsaktionen - echte Wertschätzung für ehrenamtliche Arbeit.',
    seeAllNews: 'Alle guten Nachrichten im Archiv →',
    readClub: 'Verein entdecken →',
    everyoneKicker: 'Gemeinschaft für alle',
    everyoneTitle: 'Bezahlbar. Zugänglich. Über Generationen hinweg.',
    clubsPanelTitle: 'Für Vereine & Initiativen',
    clubsPanelBody: 'Kostenlose Sichtbarkeit für regelmäßige Gruppen, offene Plätze und Veranstaltungen - weniger Rückfragen, leichterer Einstieg für neue Mitglieder und Wertschätzung für Ehrenamt.',
    clubsPanelCta: 'Verein oder Event eintragen',
    clubsPanelSecondary: 'Alle Angebote',
    cityPanelTitle: 'Einblicke für die Stadt München',
    cityPanelBody: 'Aggregierte Übersicht über gelistete Angebote, Stadtteile und bestätigte Verfügbarkeiten - datensparsam, ohne Einzelprofile, um bestehende Angebote sichtbarer zu machen.',
    metricClubs: 'Vereine & Initiativen',
    metricGroups: 'Wöchentliche Gruppen',
    metricDistricts: 'Stadtteile abgedeckt',
    metricEvents: 'Geplante Events',
    cityNote: (confirmed, unknown) =>
      `Demo-Datensatz (aggregiert, ohne Einzelprofile): ${confirmed} Gruppen mit bestätigtem Platzstatus, ${unknown} mit Status „Verfügbarkeit anfragen“. Unbekannte Verfügbarkeit wird nie als „frei“ gezählt.`
  },
  en: {
    pageTitle: 'München Macht · Discover Community Life',
    heroEyebrow: 'Community in Munich & Region',
    heroTagline: 'Your city thrives on participation. More community. Less searching.',
    heroLead: 'Find recurring clubs, youth groups, choirs, and volunteering by your free time - without needing to pick a specific hobby first.',
    heroCtaPrimary: 'Find activities',
    heroCtaSecondary: 'Browse events',
    scrollCue: 'Explore ↓',
    monthBannerMonth: 'October',
    showAllSlots: (n) => `Show all ${n} sessions`,
    showFewerSlots: 'Show fewer',
    sectionsNav: 'Sections',
    discoverKicker: 'Participate · No hobby required',
    discoverTitle: 'What could you do on Tuesday evening?',
    discoverLead: 'Sports, choirs, volunteering, and neighborhood groups side by side - try a quick preset or open the interactive weekly timetable.',
    discoverAllClubs: 'Advanced filter & timetable →',
    openFullDiscover: (n) => `Browse all ${n} groups & open weekly timetable →`,
    openFilteredDiscover: (n) => `See all ${n} matching groups on Activities →`,
    showingPreview: (shown, matched) => `Preview: ${shown} of ${matched} matching group sessions`,
    presetLabel: 'Quick presets:',
    labelDay: 'Weekday',
    labelTime: 'Time of day',
    labelAge: 'For whom?',
    labelDistrict: 'District',
    labelCategory: 'Category (optional)',
    resetFilters: 'Reset',
    demoDataBadge: 'Demo data',
    demoRecapsBadge: 'Demo recaps',
    allDays: 'Any day',
    weekend: 'Weekend (Sat & Sun)',
    allTimes: 'Any time',
    morning: 'Morning (before 12:00)',
    afternoon: 'Afternoon (12:00–17:00)',
    evening: 'Evening (17:00+)',
    allAgesOpt: 'All ages',
    allDistricts: 'All districts',
    allCategories: 'All categories',
    showingSlots: (n, total) => `Showing ${n} of ${total} recurring group sessions`,
    emptySlots: 'No recurring sessions match this filter combination in the demo dataset. Try resetting a filter or picking another day.',
    viewGroup: 'View group →',
    freeTrial: 'Free trial session',
    feeFallback: 'Fee on request',
    walkMin: (m) => `${m} min walk`,
    eventsKicker: 'Events · Tonight & soon',
    eventsTitle: 'Looking for something to do soon?',
    eventsLead: 'Tournaments, concerts, open days, and neighborhood actions - local groups welcome every visitor and helping hand.',
    carouselHint: 'Hover over a card to pause',
    seeAllEvents: 'See all events →',
    free: 'Free',
    newsKicker: 'Good News · Community Archives',
    newsTitle: 'See what people in your city made happen',
    newsLead: 'Recaps of concerts, youth tournaments, and neighborhood days - celebrating the volunteers behind Munich’s community life.',
    seeAllNews: 'Explore full Good News archive →',
    readClub: 'Visit club →',
    everyoneKicker: 'Community is for everyone',
    everyoneTitle: 'Affordable. Accessible. Across generations.',
    clubsPanelTitle: 'For Clubs & Initiatives',
    clubsPanelBody: 'Free visibility for recurring groups, open spots, and local events - fewer repetitive inquiries, easier first visits, and public recognition for volunteers.',
    clubsPanelCta: 'Add club or event',
    clubsPanelSecondary: 'Browse activities',
    cityPanelTitle: 'Insights for the City of Munich',
    cityPanelBody: 'Aggregated view of listed activities, neighborhoods, and confirmed availability - privacy-preserving, with no personal profiles, to make existing community offers easier to reach.',
    metricClubs: 'Clubs & initiatives',
    metricGroups: 'Weekly groups',
    metricDistricts: 'Districts covered',
    metricEvents: 'Upcoming events',
    cityNote: (confirmed, unknown) =>
      `Synthetic demo dataset (aggregate only, no personal profiles): ${confirmed} groups with confirmed status, ${unknown} listed as “Check availability”. Unknown availability is never counted as open.`
  }
};

const HERO_BADGES = [
  { de: 'Sport',         en: 'Sports',       bg: '#7ea6ba', darkInk: false },
  { de: 'Jugendarbeit',  en: 'Youth',        bg: '#aec36f', darkInk: false  },
  { de: 'Ehrenamt',      en: 'Volunteering', bg: '#b896c7', darkInk: false },
  { de: 'Kultur',        en: 'Culture',      bg: '#db8157', darkInk: false },
  { de: 'Nachbarschaft', en: 'Neighborhood', bg: '#f3ce78', darkInk: false  },
  { de: 'Miteinander',   en: 'Together',     bg: '#cd8ea8', darkInk: false },
  { de: 'MM.',           en: 'MM.',          bg: '#103b46', darkInk: false }
];

const CATEGORIES = [
  { key: 'sports_club',          tileClass: 'cat-tile--sport',        pillClass: 'pill-tag--sport',        de: 'Sport',                  en: 'Sports' },
  { key: 'youth_family',         tileClass: 'cat-tile--youth',        pillClass: 'pill-tag--youth',        de: 'Jugend & Familie',       en: 'Youth & Family' },
  { key: 'social_volunteering',  tileClass: 'cat-tile--volunteer',    pillClass: 'pill-tag--volunteer',    de: 'Ehrenamt',               en: 'Volunteering' },
  { key: 'neighborhood_culture', tileClass: 'cat-tile--culture',      pillClass: 'pill-tag--culture',      de: 'Kultur & Nachbarschaft', en: 'Culture & Neighborhood' },
  { key: 'civic_emergency',      tileClass: 'cat-tile--neighborhood', pillClass: 'pill-tag--neighborhood', de: 'Feuerwehr & Zivilschutz', en: 'Civic & Rescue' }
];

const DAY_ORDER = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const DAY_NAMES = {
  Monday:    { de: 'Montag',     en: 'Monday' },
  Tuesday:   { de: 'Dienstag',   en: 'Tuesday' },
  Wednesday: { de: 'Mittwoch',   en: 'Wednesday' },
  Thursday:  { de: 'Donnerstag', en: 'Thursday' },
  Friday:    { de: 'Freitag',    en: 'Friday' },
  Saturday:  { de: 'Samstag',    en: 'Saturday' },
  Sunday:    { de: 'Sonntag',    en: 'Sunday' }
};

const AGE_NAMES = {
  kids:       { de: 'Kinder',       en: 'Kids' },
  teens:      { de: 'Jugendliche',  en: 'Teens' },
  adults:     { de: 'Erwachsene',   en: 'Adults' },
  seniors:    { de: 'Senior*innen', en: 'Seniors' },
  'all-ages': { de: 'Alle Alter',   en: 'All ages' }
};

const AVAIL_LABELS = {
  open:     { de: 'Plätze frei',              en: 'Spots open',         cls: 'avail-badge--open' },
  waitlist: { de: 'Warteliste',               en: 'Waitlist',           cls: 'avail-badge--waitlist' },
  closed:   { de: 'Derzeit voll',             en: 'Currently full',     cls: 'avail-badge--closed' },
  unknown:  { de: 'Verfügbarkeit anfragen',   en: 'Check availability', cls: '' }
};

const PRESETS = [
  { id: 'tue',     de: 'Dienstag frei',      en: 'Free on Tuesday',  state: { day: 'Tuesday', time: '', age: '', district: '', category: '' } },
  { id: 'thu-eve', de: 'Donnerstagabend',    en: 'Thursday evening', state: { day: 'Thursday', time: 'evening', age: '', district: '', category: '' } },
  { id: 'kids',    de: 'Für Kinder',         en: 'For kids',         state: { day: '', time: '', age: 'kids', district: '', category: '' } },
  { id: 'weekend', de: 'Wochenende',         en: 'Weekend',          state: { day: 'weekend', time: '', age: '', district: '', category: '' } },
  { id: 'vol',     de: 'Ehrenamt entdecken', en: 'Volunteering',     state: { day: '', time: '', age: '', district: '', category: 'social_volunteering' } }
];

const AUDIENCES = [
  {
    img: '/assets/img/audience-kids.png',
    de: { title: 'Kinder & Jugend', body: 'Interessen jenseits des Üblichen entdecken - von Handball bis Jugendfeuerwehr und Werkstatt.' },
    en: { title: 'Children & Youth', body: 'Discover interests beyond the usual options - from handball to youth fire brigade and workshops.' }
  },
  {
    img: '/assets/img/audience-adults.png',
    de: { title: 'Erwachsene', body: 'Neue Hobbys und Gruppen finden, die in einen vollen Wochenplan passen.' },
    en: { title: 'Adults', body: 'Explore new hobbies and recurring groups that actually fit a busy weekly schedule.' }
  },
  {
    img: '/assets/img/audience-seniors.png',
    de: { title: 'Senior*innen', body: 'Aktiv, verbunden und mitten im Stadtteil bleiben - ohne Hürden.' },
    en: { title: 'Seniors', body: 'Stay active, connected, and involved in neighborhood life.' }
  },
  {
    img: '/assets/img/audience-newcomers.png',
    de: { title: 'Neu in München', body: 'Offene Gruppen finden, unabhängig von Sprache, Herkunft oder bestehendem Netzwerk.' },
    en: { title: 'Newcomers', body: 'Find welcoming local groups regardless of language, background, or existing network.' }
  }
];

const ARCHIVE_TABS = [
  { id: 'all',       de: 'Alle Rückblicke', en: 'All recaps' },
  { id: 'last_week', de: 'Letzte Woche',    en: 'Last week' },
  { id: 'nov',       de: 'November',        en: 'November' },
  { id: 'oct',       de: 'Oktober',         en: 'October' },
  { id: 'sep',       de: 'September',       en: 'September' }
];

/* Clearly labeled demo community recaps tied to seeded clubs & local images */
const DEMO_RECAPS = [
  {
    period: 'last_week',
    clubId: 'club-006',
    image: '/assets/img/event-concert.jpg',
    date: { de: 'Letzte Woche · Haidhausen', en: 'Last week · Haidhausen' },
    title: {
      de: 'Herbstsingen der Isarstimmen begeistert Nachbarschaft',
      en: 'Isarstimmen autumn choir evening brings Haidhausen together'
    },
    body: {
      de: 'Über 70 Zuhörerinnen und Zuhörer füllten den Gemeindesaal beim offenen Mitsing-Abend des Stadtteilchors - organisiert von sechs Ehrenamtlichen.',
      en: 'Over 70 neighbors filled the community hall for an open sing-along hosted by the Haidhausen neighborhood choir and six volunteer organizers.'
    },
    credit: { de: 'Demo-Rückblick · Haidhauser Stadtteilchor', en: 'Demo recap · Haidhausen Choir' }
  },
  {
    period: 'nov',
    clubId: 'club-005',
    image: '/assets/img/event-repair-cafe.jpg',
    date: { de: 'November · Schwabing-West', en: 'November · Schwabing-West' },
    title: {
      de: '19 Alltagsgeräte im Repair-Café gemeinsam gerettet',
      en: '19 everyday items repaired together at the Schwabing Repair Café'
    },
    body: {
      de: 'Von der Kaffeemaschine bis zum Kinderfahrrad: Nachbarinnen, Bastler und Studierende schraubten einen ganzen Samstag lang bei Kaffee und Kuchen.',
      en: 'From coffee makers to kids’ bikes, neighbors and volunteer tinkerers spent Saturday afternoon fixing things together over coffee and cake.'
    },
    credit: { de: 'Demo-Rückblick · Quartierskollektiv', en: 'Demo recap · Quartierskollektiv' }
  },
  {
    period: 'oct',
    clubId: 'club-007',
    image: '/assets/img/event-handball.jpg',
    date: { de: 'Oktober · Trudering', en: 'October · Trudering' },
    title: {
      de: 'Fairplay & volle Tribüne beim Jugend-Handballtag',
      en: 'Packed stands and fair play at the Trudering youth handball day'
    },
    body: {
      de: 'Vier Nachwuchsteams spielten ein freundschaftliches Herbstturnier - möglich gemacht durch Eltern am Buffet und ehrenamtliche Schiedsrichter.',
      en: 'Four youth teams played a friendly autumn mini-tournament, made possible by volunteer referees and parents running the snack stand.'
    },
    credit: { de: 'Demo-Rückblick · TSV Trudering', en: 'Demo recap · TSV Trudering' }
  },
  {
    period: 'sep',
    clubId: 'club-003',
    image: '/assets/img/event-firefighters.jpg',
    date: { de: 'September · Sendling', en: 'September · Sendling' },
    title: {
      de: 'Jugendfeuerwehr Sendling begrüßt neue Gesichter beim Übungstag',
      en: 'Sendling Youth Fire Brigade welcomes newcomers at open practice'
    },
    body: {
      de: 'Jugendliche aus dem Viertel probierten Teamübungen und Technik aus - mehrere Teilnehmende meldeten sich direkt für das reguläre Mittwochstraining an.',
      en: 'Local teens tried hands-on team drills and equipment demos - with several joining the regular Wednesday youth practice right after.'
    },
    credit: { de: 'Demo-Rückblick · FF Sendling', en: 'Demo recap · Sendling Fire Brigade' }
  }
];

const EVENT_CAT_LABELS = {
  Sports:       { de: 'Sport',          en: 'Sports' },
  Volunteering: { de: 'Ehrenamt',       en: 'Volunteering' },
  Civic:        { de: 'Zivilschutz',    en: 'Civic' },
  Community:    { de: 'Nachbarschaft',  en: 'Community' },
  Arts:         { de: 'Kultur & Musik', en: 'Arts & Music' }
};

const SNAP_SECTIONS = [
  { id: 'hero',           de: 'Start',            en: 'Start' },
  { id: 'month-update',   de: 'Monat',            en: 'Month' },
  { id: 'discover-now',   de: 'Mit',        en: 'Participate' },
  { id: 'events-now',     de: 'Veranstaltungen',  en: 'Events' },
  { id: 'good-news',      de: 'Gute Nachrichten', en: 'Good News' },
  { id: 'community-city', de: 'Für alle & Stadt', en: 'Everyone & City' }
];

/* ===== State ===== */
let clubs = [];
let events = [];
let allSlots = [];
let filterState = { day: '', time: '', age: '', district: '', category: '' };
let activePreset = '';
let activeArchive = 'all';
let showAllSchedules = false;
let activeSectionId = 'hero';
let heroBadgeIndex = 0;
let heroTimer = null;
let carouselRaf = null;

function parseMinutes(hhmm) {
  const [h, m] = String(hhmm || '00:00').split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

function getCategoryMeta(key) {
  return CATEGORIES.find(c => c.key === key) || {
    key,
    tileClass: 'cat-tile--sport',
    pillClass: 'pill-tag--sport',
    de: key,
    en: key
  };
}

/* ===== Static text + hero pill ===== */
function applyStaticCopy() {
  const lang = getLang();
  const dict = UI[lang] || UI.de;
  document.title = dict.pageTitle;
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const key = node.getAttribute('data-i18n');
    if (key in dict && typeof dict[key] === 'string') {
      node.textContent = dict[key];
    }
  });
}

function paintHeroPill(animate = false) {
  const pill = el('#hero-pill');
  if (!pill) return;
  const lang = getLang();
  const item = HERO_BADGES[heroBadgeIndex % HERO_BADGES.length];
  const apply = () => {
    pill.textContent = item[lang] || item.de;
    pill.style.backgroundColor = item.bg;
    pill.classList.toggle('is-dark-ink', Boolean(item.darkInk));
    pill.classList.remove('is-swapping');
  };
  if (animate) {
    pill.classList.add('is-swapping');
    setTimeout(apply, 180);
  } else {
    apply();
  }
}

function startHeroRotation() {
  paintHeroPill(false);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (heroTimer) clearInterval(heroTimer);
  heroTimer = setInterval(() => {
    heroBadgeIndex = (heroBadgeIndex + 1) % HERO_BADGES.length;
    paintHeroPill(true);
  }, 2400);
}

/* ===== Quick-finder controls & schedule-level filtering ===== */
function populateFilterSelects() {
  const lang = getLang();
  const dict = UI[lang] || UI.de;

  const setOptions = (sel, opts, currentVal) => {
    const node = el(sel);
    if (!node) return;
    node.innerHTML = opts.map(([v, label]) =>
      `<option value="${escapeHtml(v)}">${escapeHtml(label)}</option>`
    ).join('');
    node.value = currentVal;
  };

  setOptions('#f-day', [
    ['', dict.allDays],
    ...DAY_ORDER.map(d => [d, DAY_NAMES[d][lang]]),
    ['weekend', dict.weekend]
  ], filterState.day);

  setOptions('#f-time', [
    ['', dict.allTimes],
    ['morning', dict.morning],
    ['afternoon', dict.afternoon],
    ['evening', dict.evening]
  ], filterState.time);

  setOptions('#f-age', [
    ['', dict.allAgesOpt],
    ['kids', AGE_NAMES.kids[lang]],
    ['teens', AGE_NAMES.teens[lang]],
    ['adults', AGE_NAMES.adults[lang]],
    ['seniors', AGE_NAMES.seniors[lang]],
    ['all-ages', AGE_NAMES['all-ages'][lang]]
  ], filterState.age);

  const districts = [...new Set(allSlots.map(r => r.slot.location?.district).filter(Boolean))].sort();
  setOptions('#f-district', [
    ['', dict.allDistricts],
    ...districts.map(d => [d, d])
  ], filterState.district);

  setOptions('#f-category', [
    ['', dict.allCategories],
    ...CATEGORIES.map(c => [c.key, c[lang]])
  ], filterState.category);
}

function renderPresets() {
  const lang = getLang();
  const dict = UI[lang] || UI.de;
  const row = el('#preset-row');
  if (!row) return;

  row.innerHTML =
    `<span class="preset-label">${escapeHtml(dict.presetLabel)}</span>` +
    PRESETS.map(p => `
      <button
        type="button"
        class="preset-chip${activePreset === p.id ? ' is-active' : ''}"
        data-preset="${p.id}"
      >${escapeHtml(p[lang])}</button>`).join('');

  row.querySelectorAll('[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-preset');
      if (activePreset === id) {
        activePreset = '';
        filterState = { day: '', time: '', age: '', district: '', category: '' };
      } else {
        const preset = PRESETS.find(p => p.id === id);
        if (!preset) return;
        activePreset = id;
        filterState = { ...preset.state };
      }
      populateFilterSelects();
      renderPresets();
      renderCategoryStrip();
      renderSchedules();
    });
  });
}

function renderCategoryStrip() {
  const lang = getLang();
  const strip = el('#cat-strip');
  if (!strip) return;

  strip.innerHTML = CATEGORIES.map(cat => {
    const count = allSlots.filter(r => r.club.category === cat.key).length;
    const pressed = filterState.category === cat.key;
    return `
      <button
        type="button"
        class="cat-tile ${cat.tileClass}"
        data-cat="${cat.key}"
        aria-pressed="${pressed}"
      >
        <span>${escapeHtml(cat[lang])}</span>
        <span class="cat-tile__count">${count}</span>
      </button>`;
  }).join('');

  strip.querySelectorAll('[data-cat]').forEach(btn => {
    btn.addEventListener('click', () => {
      const key = btn.getAttribute('data-cat');
      activePreset = '';
      filterState.category = filterState.category === key ? '' : key;
      const sel = el('#f-category');
      if (sel) sel.value = filterState.category;
      renderPresets();
      renderCategoryStrip();
      renderSchedules();
    });
  });
}

function matchesSchedule(row) {
  const { club, slot } = row;

  if (filterState.day) {
    if (filterState.day === 'weekend') {
      if (slot.dayOfWeek !== 'Saturday' && slot.dayOfWeek !== 'Sunday') return false;
    } else if (slot.dayOfWeek !== filterState.day) {
      return false;
    }
  }

  if (filterState.time) {
    const mins = parseMinutes(slot.startTime);
    if (filterState.time === 'morning' && mins >= 12 * 60) return false;
    if (filterState.time === 'afternoon' && (mins < 12 * 60 || mins >= 17 * 60)) return false;
    if (filterState.time === 'evening' && mins < 17 * 60) return false;
  }

  if (filterState.age) {
    const slotAge = slot.ageGroup || '';
    if (filterState.age === 'all-ages') {
      if (slotAge !== 'all-ages') return false;
    } else if (slotAge !== filterState.age && slotAge !== 'all-ages') {
      return false;
    }
  }

  if (filterState.district && slot.location?.district !== filterState.district) {
    return false;
  }

  if (filterState.category && club.category !== filterState.category) {
    return false;
  }

  return true;
}

function renderSchedules() {
  const lang = getLang();
  const dict = UI[lang] || UI.de;
  const grid = el('#schedule-results');
  const countEl = el('#schedule-count');
  if (!grid || !countEl) return;

  const filtered = allSlots.filter(matchesSchedule);
  const PREVIEW_LIMIT = 4;
  const visible = filtered.slice(0, PREVIEW_LIMIT);
  const hasFilter = Object.values(filterState).some(Boolean);

  countEl.textContent = dict.showingPreview(visible.length, filtered.length);

  if (!filtered.length) {
    grid.innerHTML = `<div class="empty-box">${escapeHtml(dict.emptySlots)}</div>`;
    const moreWrap = el('#schedule-more-wrap');
    if (moreWrap) {
      moreWrap.innerHTML = `<a class="btn btn-sm" href="/clubs.html">${escapeHtml(dict.openFullDiscover(allSlots.length))}</a>`;
    }
    return;
  }

  grid.innerHTML = visible.map(({ club, slot }) => {
    const cat = getCategoryMeta(club.category);
    const dayLabel = DAY_NAMES[slot.dayOfWeek]?.[lang] || slot.dayOfWeek;
    const ageLabel = AGE_NAMES[slot.ageGroup]?.[lang] || slot.ageGroup || '';
    const statusKey = ['open', 'waitlist', 'closed'].includes(slot.availability?.status)
      ? slot.availability.status
      : 'unknown';
    const avail = AVAIL_LABELS[statusKey];
    const transit = slot.location?.transit;
    const transitLine = transit
      ? `${transit.line} ${transit.stop} (${dict.walkMin(transit.walkMinutes)})`
      : '';
    const href = `/club.html?id=${encodeURIComponent(club.clubId)}&slot=${encodeURIComponent(slot.id)}`;

    return `
      <article class="sched-card">
        <div class="sched-card__top">
          <div class="sched-card__badges">
            <span class="pill-tag ${cat.pillClass}">${escapeHtml(cat[lang])}</span>
            ${ageLabel ? `<span class="pill-tag">${escapeHtml(ageLabel)}</span>` : ''}
            <span class="avail-badge ${avail.cls}">${escapeHtml(avail[lang])}</span>
          </div>
          <h3>${escapeHtml(slot.groupName)}</h3>
          <p class="sched-card__club">${escapeHtml(club.name)}</p>
          <div class="sched-card__meta">
            <span><strong>${escapeHtml(dayLabel)} · ${escapeHtml(slot.startTime)}–${escapeHtml(slot.endTime)}</strong></span>
            <span>${escapeHtml(slot.location?.name || '')}${slot.location?.district ? `, ${escapeHtml(slot.location.district)}` : ''}</span>
            ${transitLine ? `<span>${escapeHtml(transitLine)}</span>` : ''}
          </div>
        </div>
        <div class="sched-card__foot">
          <span class="muted">${escapeHtml(club.trial?.freeTrial ? dict.freeTrial : (club.membership?.feeMonthly || dict.feeFallback))}</span>
          <a class="sched-card__link" href="${href}">${escapeHtml(dict.viewGroup)}</a>
        </div>
      </article>`;
  }).join('');

  const moreWrap = el('#schedule-more-wrap');
  if (moreWrap) {
    const ctaText = hasFilter
      ? dict.openFilteredDiscover(filtered.length)
      : dict.openFullDiscover(allSlots.length);
    moreWrap.innerHTML = `<a class="btn btn-sm" href="/clubs.html">${escapeHtml(ctaText)}</a>`;
  }
}

function wireFilterInputs() {
  const bind = (sel, key) => {
    el(sel)?.addEventListener('change', (ev) => {
      activePreset = '';
      filterState[key] = ev.target.value;
      renderPresets();
      renderCategoryStrip();
      renderSchedules();
    });
  };
  bind('#f-day', 'day');
  bind('#f-time', 'time');
  bind('#f-age', 'age');
  bind('#f-district', 'district');
  bind('#f-category', 'category');

  el('#f-reset')?.addEventListener('click', () => {
    activePreset = '';
    filterState = { day: '', time: '', age: '', district: '', category: '' };
    populateFilterSelects();
    renderPresets();
    renderCategoryStrip();
    renderSchedules();
  });
}

/* ===== Infinite events carousel (with pause on hover/focus) ===== */
function localizedEventCard(ev, clubName, lang) {
  const dict = UI[lang] || UI.de;
  const locale = lang === 'de' ? 'de-DE' : 'en-GB';
  const dt = new Date(ev.startsAt);
  const dateStr = dt.toLocaleDateString(locale, { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' });
  const timeStr = dt.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
  const catLabel = EVENT_CAT_LABELS[ev.category]?.[lang] || ev.category;
  const priceLabel = ev.price === 0 ? dict.free : `${ev.price} ${ev.currency || 'EUR'}`;
  const clubHref = ev.clubId ? `/club.html?id=${encodeURIComponent(ev.clubId)}` : '/events.html';

  return `
    <article class="card">
      <img class="thumb" src="${escapeHtml(ev.image)}" alt="" loading="lazy"
           onerror="this.src='/assets/img/club-fallback.svg'">
      <div class="body">
        <div class="tags">
          <span class="badge badge-accent">${escapeHtml(catLabel)}</span>
          <span class="badge">${escapeHtml(priceLabel)}</span>
        </div>
        <h3>${escapeHtml(ev.title)}</h3>
        <p>${escapeHtml(ev.summary)}</p>
        <p class="muted"><small>${escapeHtml(dateStr)} · ${escapeHtml(timeStr)} · ${escapeHtml(ev.venue)}</small></p>
        <div class="foot">
          <a href="${clubHref}"><small>${escapeHtml(clubName)}</small></a>
        </div>
      </div>
    </article>`;
}

function initInfiniteCarousel(track, pxPerSecond = 40) {
  if (carouselRaf) {
    cancelAnimationFrame(carouselRaf);
    carouselRaf = null;
  }
  if (!track || !track.children.length) return;
  track.style.transform = 'translateX(0px)';

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const originals = [...track.children];
  originals.forEach(node => {
    const copy = node.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    copy.querySelectorAll('img[loading="lazy"]').forEach(img => { img.loading = 'eager'; });
    track.appendChild(copy);
  });

  let setWidth = 0;
  const measure = () => {
    const cs = getComputedStyle(track);
    const gap = parseFloat(cs.columnGap || cs.gap) || 0;
    setWidth = (track.scrollWidth + gap) / 2;
  };
  measure();
  track.querySelectorAll('img').forEach(img => {
    if (!img.complete) img.addEventListener('load', measure, { once: true });
  });

  let paused = false;
  const container = el('#events-carousel');
  if (container && !container.dataset.pauseWired) {
    container.dataset.pauseWired = '1';
    container.addEventListener('mouseenter', () => { container.dataset.paused = '1'; });
    container.addEventListener('mouseleave', () => { container.dataset.paused = ''; });
    container.addEventListener('focusin', () => { container.dataset.paused = '1'; });
    container.addEventListener('focusout', () => { container.dataset.paused = ''; });
  }

  let offset = 0;
  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    paused = Boolean(container?.dataset.paused);
    if (!paused) {
      offset -= pxPerSecond * dt;
      if (setWidth && -offset >= setWidth) offset += setWidth;
      track.style.transform = `translateX(${offset}px)`;
    }
    carouselRaf = requestAnimationFrame(frame);
  }
  carouselRaf = requestAnimationFrame(frame);
}

function renderEventsCarousel() {
  const upcoming = el('#upcoming');
  if (!upcoming) return;
  const lang = getLang();
  const clubName = id => (clubs.find(c => c.clubId === id) || {}).name || '';

  upcoming.innerHTML = [...events]
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    .map(ev => localizedEventCard(ev, clubName(ev.clubId), lang))
    .join('');

  initInfiniteCarousel(upcoming);
}

/* ===== Good News Archive ===== */
function renderArchive() {
  const lang = getLang();
  const dict = UI[lang] || UI.de;
  const tabs = el('#archive-tabs');
  const grid = el('#news-grid');
  if (!tabs || !grid) return;

  tabs.innerHTML = ARCHIVE_TABS.map(tab => `
    <button
      type="button"
      role="tab"
      class="archive-tab"
      aria-selected="${activeArchive === tab.id}"
      data-period="${tab.id}"
    >${escapeHtml(tab[lang])}</button>`).join('');

  tabs.querySelectorAll('[data-period]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeArchive = btn.getAttribute('data-period');
      renderArchive();
    });
  });

  const list = activeArchive === 'all'
    ? DEMO_RECAPS
    : DEMO_RECAPS.filter(r => r.period === activeArchive);

  grid.innerHTML = list.map(item => `
    <article class="news-card">
      <img class="news-card__img" src="${escapeHtml(item.image)}" alt="" loading="lazy"
           onerror="this.src='/assets/img/club-fallback.svg'">
      <div class="news-card__body">
        <span class="news-card__date">${escapeHtml(item.date[lang])}</span>
        <h3>${escapeHtml(item.title[lang])}</h3>
        <p>${escapeHtml(item.body[lang])}</p>
        <div class="news-card__foot">
          <span>${escapeHtml(item.credit[lang])}</span>
          <a href="/club.html?id=${encodeURIComponent(item.clubId)}">${escapeHtml(dict.readClub)}</a>
        </div>
      </div>
    </article>`).join('');
}

/* ===== Audience & City Insights (live-computed from JSON) ===== */
function renderAudienceAndCity() {
  const lang = getLang();
  const dict = UI[lang] || UI.de;

  const aud = el('#audience-grid');
  if (aud) {
    aud.innerHTML = AUDIENCES.map(a => `
      <article class="audience-card">
        <div class="audience-card__art">
          <img src="${escapeHtml(a.img)}" alt="" loading="lazy">
        </div>
        <div class="audience-card__text">
          <h3>${escapeHtml(a[lang].title)}</h3>
          <p>${escapeHtml(a[lang].body)}</p>
        </div>
      </article>`).join('');
  }

  const metricsEl = el('#city-metrics');
  const noteEl = el('#city-metrics-note');
  if (metricsEl && noteEl) {
    const districts = new Set(allSlots.map(r => r.slot.location?.district).filter(Boolean));
    const confirmed = allSlots.filter(r =>
      ['open', 'waitlist', 'closed'].includes(r.slot.availability?.status)
    ).length;
    const unknown = allSlots.length - confirmed;

    metricsEl.innerHTML = `
      <div class="city-metric"><b>${clubs.length}</b><span>${escapeHtml(dict.metricClubs)}</span></div>
      <div class="city-metric"><b>${allSlots.length}</b><span>${escapeHtml(dict.metricGroups)}</span></div>
      <div class="city-metric"><b>${districts.size}</b><span>${escapeHtml(dict.metricDistricts)}</span></div>
      <div class="city-metric"><b>${events.length}</b><span>${escapeHtml(dict.metricEvents)}</span></div>`;
    noteEl.textContent = dict.cityNote(confirmed, unknown);
  }
}

/* ===== Right-edge snap navigation dots ===== */
function renderSnapDots() {
  const nav = el('#snap-dots');
  if (!nav) return;
  const lang = getLang();
  const dict = UI[lang] || UI.de;
  nav.setAttribute('aria-label', dict.sectionsNav);

  nav.innerHTML = SNAP_SECTIONS.map(sec => `
    <button
      type="button"
      class="snap-dot"
      data-target="${sec.id}"
      title="${escapeHtml(sec[lang])}"
      aria-label="${escapeHtml(sec[lang])}"
      aria-current="${activeSectionId === sec.id ? 'true' : 'false'}"
    ></button>`).join('');

  nav.querySelectorAll('.snap-dot').forEach(btn => {
    btn.addEventListener('click', () => {
      const target = document.getElementById(btn.getAttribute('data-target'));
      target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });
}

function observeSnapSections() {
  if (!('IntersectionObserver' in window)) return;
  const observer = new IntersectionObserver((entries) => {
    const visible = entries
      .filter(e => e.isIntersecting)
      .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
    if (!visible?.target?.id) return;
    if (activeSectionId !== visible.target.id) {
      activeSectionId = visible.target.id;
      document.querySelectorAll('#snap-dots .snap-dot').forEach(dot => {
        dot.setAttribute('aria-current', dot.getAttribute('data-target') === activeSectionId ? 'true' : 'false');
      });
    }
  }, { threshold: [0.35, 0.6] });

  SNAP_SECTIONS.forEach(sec => {
    const node = document.getElementById(sec.id);
    if (node) observer.observe(node);
  });
}

function renderAll() {
  applyStaticCopy();
  paintHeroPill(false);
  populateFilterSelects();
  renderPresets();
  renderCategoryStrip();
  renderSchedules();
  renderEventsCarousel();
  renderArchive();
  renderAudienceAndCity();
  renderSnapDots();
}

async function init() {
  applyStaticCopy();
  startHeroRotation();
  wireFilterInputs();
  renderSnapDots();
  observeSnapSections();

  try {
    [events, clubs] = await Promise.all([api.getEvents(), api.getClubs()]);
    allSlots = clubs.flatMap(club =>
      (club.schedules || []).map(slot => ({ club, slot }))
    );
    // Keep schedule list neatly sorted by weekday then start time
    allSlots.sort((a, b) => {
      const da = DAY_ORDER.indexOf(a.slot.dayOfWeek);
      const db = DAY_ORDER.indexOf(b.slot.dayOfWeek);
      if (da !== db) return da - db;
      return parseMinutes(a.slot.startTime) - parseMinutes(b.slot.startTime);
    });

    renderAll();
  } catch (err) {
    showError(el('#schedule-results'), err);
    showError(el('#upcoming'), err);
  }
}

onLangChange(() => renderAll());
init();
