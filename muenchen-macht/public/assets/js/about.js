// Bilingual storytelling About page embodying the HackaTUM pitch deck & brief:
// interactive "Meet Ben" storyboard, "More than just a hobby" impact mosaic,
// 3-stakeholder breakdown, and live-computed demo dataset snapshot.
import { api } from './api.js';
import { CONFIG } from './config.js';
import { el, escapeHtml as e } from './utils.js';
import { getLang, onLangChange } from './i18n.js';

const COPY = {
  de: {
    pageTitle: 'Über uns · München Macht',
    eyebrow: 'HackaTUM · Challenge der Stadt München',
    title: 'München fehlt keine Gemeinschaft - nur ein zentraler Zugang.',
    lead: 'Jede Woche schaffen Ehrenamtliche bezahlbare Angebote für Sport, Musik, Jugendarbeit und Nachbarschaft. München Macht bringt sie an einen Ort, damit man ohne langes Suchen mitmachen kann.',
    ctaActivities: 'Angebote entdecken',
    ctaEvents: 'Veranstaltungen ansehen',
    ctaNews: 'Gute Nachrichten',
    benKicker: 'Warum wir das bauen',
    benHeading: 'Die Geschichte von Ben - und tausenden Münchner*innen',
    benSub: 'Sieh selbst, warum übergreifende Suche den Unterschied macht',
    benTabs: [
      'Das Problem: verstreute Infos',
      'Was MM. anders macht',
      'Bens neuer Dienstag'
    ],
    benStep1Title: 'Das ist Ben. Ben lebt in einer Stadt voller Möglichkeiten.',
    benStep1P1: 'Ben geht es eigentlich okay. Nicht wirklich traurig, aber auch nicht richtig angekommen. Er hätte Dienstagabend Zeit - aber wie soll er herausfinden, was es in seiner Nähe gibt?',
    benStep1P2: 'Heute muss man zuerst wissen, nach welchem Verein oder Hobby man sucht, und sich durch Dutzende verstreute Kanäle klicken:',
    benStep1Quote: '„Wäre es nicht schön, wenn man einfach schaut, was Dienstagabend passt?“',
    channels: [
      'Vereinswebsites',
      'Pfarrbriefe',
      'Social Media',
      'WhatsApp-Status',
      'Lokale Verzeichnisse',
      'Schwarze Bretter',
      'Mundpropaganda',
      '… und noch viel mehr'
    ],
    benStep2Title: 'All-in-One ohne Interessenzwang',
    benStep2P1: 'Viele bestehende Plattformen decken jeweils nur einen Teil ab - nur Konzerte, nur Kindersport oder nur eine einzelne Organisation. München Macht denkt vom Alltag aus:',
    diffNot: [
      'Nicht nur für Kindersport',
      'Nicht nur für wohltätige Organisationen',
      'Nicht nur für Veranstaltungen einer Gemeinde',
      'Nicht nur für eine einzige Interessengruppe'
    ],
    diffYes: 'Sondern ALLES, was Ben am Dienstagabend machen könnte - mit klaren Zeiten, Kosten und echtem Platzstatus.',
    benPicks: [
      {
        tag: 'Sport · Dienstag 19:00',
        cls: 'ben-pick__tag--sport',
        title: 'Karate für Erwachsene & Einsteiger',
        meta: 'Münchner Karate-Dojo Schwabing · Plätze frei · Kostenlos testen',
        href: '/club.html?id=club-031&slot=slot-067',
        cta: 'Ansehen →'
      },
      {
        tag: 'Kultur · Dienstag 19:00',
        cls: 'ben-pick__tag--culture',
        title: 'Offener Feierabendchor',
        meta: 'Haidhauser Stadtteilchor Isarstimmen · Plätze frei',
        href: '/club.html?id=club-006&slot=slot-012',
        cta: 'Ansehen →'
      },
      {
        tag: 'Event · Sonntag 17:00',
        cls: 'ben-pick__tag--event',
        title: 'Jugendband-Konzert im Westend',
        meta: 'Kostenloser Eintritt · Besucher*innen & Helfer willkommen',
        href: '/events.html?q=Jugendband',
        cta: 'Zum Event →'
      }
    ],
    benStep3Title: 'Und Ben heute?',
    benStep3P1: 'Ben hat sich für das kostenlose Karate-Probetraining angemeldet, war am Sonntag auf dem Konzert einer Jugendband im Westend - und freut sich schon auf nächsten Dienstag.',
    benStep3P2: 'Genau das ist unser Ziel: die Einstiegshürde so weit wie möglich senken, bestehende Angebote sichtbar machen und ehrenamtliche Arbeit im Archiv feiern.',
    benHappyCaption: 'Deine Stadt lebt vom Mitmachen. Mehr Gemeinschaft. Weniger Suchen.',
    impactKicker: 'Gesellschaftlicher Mehrwert',
    impactHeading: 'Mehr als nur ein Hobby',
    impactSub: 'Wenn gemeinnützige Angebote leichter gefunden werden, entsteht spürbarer Zusammenhalt in jedem Viertel.',
    impacts: [
      ['Stärkere, vernetzte Viertel', 'Menschen begegnen sich regelmäßig direkt in ihrer Nachbarschaft.'],
      ['Körperliche & mentale Gesundheit', 'Bewegung, Musik und gemeinsame Projekte tun gut.'],
      ['Weniger Einsamkeit & Isolation', 'Leichter Anschluss für Zugezogene, Alleinlebende und Senior*innen.'],
      ['Mehr Teilhabe & Integration', 'Offene, bezahlbare Gruppen über Sprach- und Altersgrenzen hinweg.'],
      ['Mehr Ehrenamt & Engagement', 'Sichtbarkeit für Vereine, Feuerwehr, Repair-Cafés und Initiativen.'],
      ['Über Generationen hinweg', 'Vom Kinder-Handball bis zum Seniorenchor auf einer Plattform.']
    ],
    stakeKicker: 'Gemeinsam für München & Region',
    stakeHeading: 'Was München Macht für alle Beteiligten bringt',
    stakeSub: 'Alltag endet nicht an Stadtgrenzen - deshalb verbinden wir München und umliegende Gemeinden in einem Modell.',
    stakes: [
      {
        kicker: 'Für Bürger*innen',
        title: 'Weniger suchen, leichter vorbeikommen',
        body: 'Finde Gruppen nach Zeit, Alter, Ort, Kosten und offenen Plätzen - auch ohne bestehendes Netzwerk.',
        points: ['Suche nach freier Zeit statt nur nach Vereinsnamen', 'Transparente Beiträge und Schnupperinfos', 'Gute Nachrichten aus der eigenen Nachbarschaft']
      },
      {
        kicker: 'Für Vereine & Initiativen',
        title: 'Kostenlose Sichtbarkeit & Anerkennung',
        body: 'Gemeinnützige Gruppen, Chöre, Pfadfinder und Initiativen (auch ohne e.V.) präsentieren sich ohne Aufwand.',
        points: ['Passendere Anfragen dank klarer Gruppeninfos', 'Veranstaltungen und Rückblicke im eigenen Profil', 'Ehrenamtliche Arbeit öffentlich würdigen']
      },
      {
        kicker: 'Für die Stadt München',
        title: 'Bestehende Angebote besser nutzbar machen',
        body: 'Mehr Reichweite für bereits geförderte Vereins- und Kulturangebote plus datensparsame Übersicht.',
        points: ['Aggregierte Einblicke zu Angeboten und Wartelisten', 'Datenschutzfreundlich: keine Einzelprofile oder Wohnadressen', 'Regional erweiterbar, mit klarem Stadt-Filter']
      }
    ],
    statsHeading: 'Aktueller Prototyp in Zahlen',
    demoBadge: 'Synthetische Demo-Daten',
    metricClubs: 'Vereine & Initiativen',
    metricSlots: 'Wöchentliche Gruppen',
    metricOpen: 'Gruppen mit freien Plätzen',
    metricPlaces: 'Stadtteile & Gemeinden',
    metricEvents: 'Geplante Events',
    metricRecaps: 'Gute-Nachrichten-Rückblicke',
    statsNote: (open, waitlist, unknown) =>
      `Hinweis: Alle Zahlen stammen live aus dem synthetischen HackaTUM-Demo-Datensatz (${open} frei, ${waitlist} Warteliste, ${unknown} „Verfügbarkeit anfragen“). Unbekannte Verfügbarkeit wird nie als frei gezählt; es werden keine offiziellen städtischen Statistiken erfunden.`
  },
  en: {
    pageTitle: 'About us · München Macht',
    eyebrow: 'HackaTUM · City of Munich Challenge',
    title: 'Munich doesn’t lack community - it lacks one place to find it.',
    lead: 'Every week, volunteers create affordable opportunities for sport, music, youth groups, and neighborhood life. München Macht brings them together so anyone can join with less searching.',
    ctaActivities: 'Explore activities',
    ctaEvents: 'Browse events',
    ctaNews: 'Good News archive',
    benKicker: 'Why we are building this',
    benHeading: 'The story of Ben - and thousands of Munich residents',
    benSub: 'Click through the three chapters to see why time-based, cross-sector discovery changes everything.',
    benTabs: [
      'The problem: scattered info',
      'What makes MM. different',
      'Ben’s new Tuesday'
    ],
    benStep1Title: 'This is Ben. Ben lives in a city filled with opportunities.',
    benStep1P1: 'Ben is fine. He’s not exactly sad, but he’s not really connected either. He has Tuesday evenings free - yet finding what he could actually join nearby feels like detective work.',
    benStep1P2: 'Today you have to know which club or hobby to search for first, then dig through dozens of disconnected places:',
    benStep1Quote: '“What if you could simply see everything happening on Tuesday evening?”',
    channels: [
      'Club websites',
      'Parish newsletters',
      'Social media',
      'WhatsApp Status',
      'Local directories',
      'Noticeboards',
      'Word of mouth',
      '… and more'
    ],
    benStep2Title: 'All-in-one without requiring a hobby first',
    benStep2P1: 'Existing directories each cover only a narrow slice - only nightlife events, only youth sports, or a single organization. München Macht starts from real everyday schedules:',
    diffNot: [
      'Not just for children’s sports',
      'Not just for charity organizations',
      'Not just for events of one community',
      'Not just a single interest group of any kind'
    ],
    diffYes: 'But ANYTHING Ben could do on Tuesday evening - with clear schedules, costs, and honest availability.',
    benPicks: [
      {
        tag: 'Sports · Tue 19:00',
        cls: 'ben-pick__tag--sport',
        title: 'Karate for Adults & Beginners',
        meta: 'Münchner Karate-Dojo Schwabing · Open spots · Free trial',
        href: '/club.html?id=club-031&slot=slot-067',
        cta: 'View group →'
      },
      {
        tag: 'Culture · Tue 19:00',
        cls: 'ben-pick__tag--culture',
        title: 'Open After-Work Choir',
        meta: 'Haidhauser Stadtteilchor Isarstimmen · Open spots',
        href: '/club.html?id=club-006&slot=slot-012',
        cta: 'View group →'
      },
      {
        tag: 'Event · Sun 17:00',
        cls: 'ben-pick__tag--event',
        title: 'Youth Band Concert in Westend',
        meta: 'Free entry · Visitors & helpers welcome',
        href: '/events.html?q=Jugendband',
        cta: 'View event →'
      }
    ],
    benStep3Title: 'And Ben today?',
    benStep3P1: 'Ben signed up for a free beginner Karate trial, went to a youth band concert on Sunday - and is already looking forward to next Tuesday.',
    benStep3P2: 'That is our mission: lower the entry barrier as much as possible, make existing local resources accessible, and celebrate the volunteers behind them.',
    benHappyCaption: 'Your city thrives on participation. More community. Less searching.',
    impactKicker: 'Social impact',
    impactHeading: 'More than just a hobby',
    impactSub: 'When existing noncommercial community offers become easy to discover, the entire city benefits.',
    impacts: [
      ['Stronger, connected neighborhoods', 'People meet regularly right where they live and work.'],
      ['Better physical & mental well-being', 'Movement, music, and shared purpose lift everyday life.'],
      ['Less loneliness & social isolation', 'Easy first steps for newcomers, singles, and seniors alike.'],
      ['Greater inclusion & integration', 'Affordable, welcoming groups across languages and backgrounds.'],
      ['More civic engagement', 'Visibility for volunteer brigades, repair cafés, and local initiatives.'],
      ['Across all generations', 'From kids’ handball to senior choirs in one accessible place.']
    ],
    stakeKicker: 'Built for Munich & region',
    stakeHeading: 'Value for citizens, clubs, and the City of Munich',
    stakeSub: 'Everyday life does not stop at municipal borders - we start in Munich and design for the surrounding region.',
    stakes: [
      {
        kicker: 'For citizens',
        title: 'Less searching, easier first visits',
        body: 'Discover groups by free time, age, location, cost, and availability without needing an existing network.',
        points: ['Browse by weekly free time - hobby optional', 'Transparent fees and free trial instructions', 'Uplifting Good News from your own neighborhood']
      },
      {
        kicker: 'For clubs & initiatives',
        title: 'Free visibility & recognition',
        body: 'Nonprofit clubs, choirs, scouts, and grassroots groups (even without formal e.V. status) shine with minimal effort.',
        points: ['Better-fit inquiries thanks to group-level details', 'Showcase tournaments, concerts, and recaps', 'Public credit for unpaid volunteer work']
      },
      {
        kicker: 'For the City of Munich',
        title: 'Greater reach for existing offers',
        body: 'Helps residents find community spaces and publicly supported offers, paired with privacy-preserving insights.',
        points: ['Aggregated view of supply, waitlists, and districts', 'Privacy-first: zero personal profiles or home addresses', 'Region-ready architecture with city-specific filtering']
      }
    ],
    statsHeading: 'Current prototype by the numbers',
    demoBadge: 'Synthetic demo data',
    metricClubs: 'Clubs & initiatives',
    metricSlots: 'Weekly groups',
    metricOpen: 'Groups with open spots',
    metricPlaces: 'Districts & towns',
    metricEvents: 'Upcoming events',
    metricRecaps: 'Good News recaps',
    statsNote: (open, waitlist, unknown) =>
      `Note: All counts are computed live from our synthetic HackaTUM demo dataset (${open} open, ${waitlist} waitlisted, ${unknown} listed as “Check availability”). Unknown availability is never treated as open, and no official municipal figures are fabricated.`
  }
};

const dict = () => COPY[getLang()] || COPY.de;

let activeStep = 0;
let data = { clubs: [], events: [], recaps: [] };

async function loadRecaps() {
  if (api.getRecaps) return api.getRecaps();
  const r = await fetch(
    CONFIG.MODE === 'mock' ? `${CONFIG.MOCK_BASE}/recaps.json` : `${CONFIG.API_BASE}/recaps`
  );
  return r.ok ? r.json() : [];
}

function applyStaticCopy() {
  const c = dict();
  document.title = c.pageTitle;
  document.querySelectorAll('[data-i18n]').forEach(node => {
    const key = node.getAttribute('data-i18n');
    if (key in c && typeof c[key] === 'string') node.textContent = c[key];
  });
}

function renderBenStory() {
  const c = dict();
  const tabsEl = el('#ben-steps');
  const stageEl = el('#ben-stage');
  if (!tabsEl || !stageEl) return;

  tabsEl.innerHTML = c.benTabs.map((label, idx) => `
    <button
      type="button"
      role="tab"
      class="ben-step"
      aria-selected="${activeStep === idx}"
      data-step="${idx}"
    >
      <span class="ben-step__num">${idx + 1}</span>
      <span>${e(label)}</span>
    </button>`).join('');

  tabsEl.querySelectorAll('[data-step]').forEach(btn => {
    btn.addEventListener('click', () => {
      activeStep = Number(btn.dataset.step);
      renderBenStory();
    });
  });

  if (activeStep === 0) {
    stageEl.innerHTML = `
      <div class="ben-copy">
        <div class="ben-intro-row">
          <img class="ben-portrait" src="/assets/img/illus-ben.png" alt="Ben">
          <div>
            <h3>${e(c.benStep1Title)}</h3>
            <p>${e(c.benStep1P1)}</p>
          </div>
        </div>
        <p>${e(c.benStep1P2)}</p>
        <p class="ben-quote">${e(c.benStep1Quote)}</p>
      </div>
      <div class="scatter-grid" aria-label="Fragmented channels">
        ${c.channels.map(ch => `<div class="scatter-tile">${e(ch)}</div>`).join('')}
      </div>`;
  } else if (activeStep === 1) {
    stageEl.innerHTML = `
      <div class="ben-copy">
        <h3>${e(c.benStep2Title)}</h3>
        <p>${e(c.benStep2P1)}</p>
        <ul class="ben-diff-list">
          ${c.diffNot.map(item => `<li><span class="ben-diff-x">×</span><span>${e(item)}</span></li>`).join('')}
          <li><span class="ben-diff-check">✓</span><strong>${e(c.diffYes)}</strong></li>
        </ul>
      </div>
      <div class="ben-picks">
        ${c.benPicks.map(p => `
          <a class="ben-pick" href="${p.href}">
            <div>
              <span class="ben-pick__tag ${p.cls}">${e(p.tag)}</span>
              <h4>${e(p.title)}</h4>
              <p>${e(p.meta)}</p>
            </div>
            <span class="ben-pick__go">${e(p.cta)}</span>
          </a>`).join('')}
      </div>`;
  } else {
    stageEl.innerHTML = `
      <div class="ben-copy">
        <h3>${e(c.benStep3Title)}</h3>
        <p>${e(c.benStep3P1)}</p>
        <p>${e(c.benStep3P2)}</p>
      </div>
      <div class="ben-happy-visual">
        <img class="ben-happy-visual__img" src="/assets/img/illus-friends.png" alt="">
        <p class="ben-happy-caption">${e(c.benHappyCaption)}</p>
      </div>`;
  }
}

function renderImpactAndStakeholders() {
  const c = dict();
  const imp = el('#impact-grid');
  if (imp) {
    imp.innerHTML = c.impacts.map(([title, body], idx) => `
      <article class="impact-tile impact-tile--${idx + 1}">
        <h3>${e(title)}</h3>
        <p>${e(body)}</p>
      </article>`).join('');
  }

  const stake = el('#stake-grid');
  if (stake) {
    stake.innerHTML = c.stakes.map(s => `
      <article class="stake-card">
        <span class="stake-card__kicker">${e(s.kicker)}</span>
        <h3>${e(s.title)}</h3>
        <p>${e(s.body)}</p>
        <ul>${s.points.map(pt => `<li>${e(pt)}</li>`).join('')}</ul>
      </article>`).join('');
  }
}

function renderSnapshot() {
  const c = dict();
  const statsEl = el('#about-stats');
  const noteEl = el('#about-stats-note');
  if (!statsEl || !noteEl) return;

  const allSlots = data.clubs.flatMap(cl => cl.schedules || []);
  const open = allSlots.filter(s => s.availability?.status === 'open').length;
  const waitlist = allSlots.filter(s => s.availability?.status === 'waitlist').length;
  const unknown = allSlots.filter(s => !['open', 'waitlist', 'closed'].includes(s.availability?.status)).length;
  const places = new Set(allSlots.map(s => s.location?.municipality && s.location.municipality !== 'München'
    ? s.location.municipality
    : s.location?.district).filter(Boolean));

  const metrics = [
    [data.clubs.length, c.metricClubs],
    [allSlots.length, c.metricSlots],
    [open, c.metricOpen],
    [places.size, c.metricPlaces],
    [data.events.length, c.metricEvents],
    [data.recaps.length, c.metricRecaps]
  ];

  statsEl.innerHTML = metrics.map(([val, label]) => `
    <div class="snapshot-metric">
      <b>${val}</b>
      <span>${e(label)}</span>
    </div>`).join('');

  noteEl.textContent = c.statsNote(open, waitlist, unknown);
}

function renderAll() {
  applyStaticCopy();
  renderBenStory();
  renderImpactAndStakeholders();
  renderSnapshot();
}

async function init() {
  applyStaticCopy();
  renderBenStory();
  renderImpactAndStakeholders();
  try {
    const [clubs, events, recaps] = await Promise.all([
      api.getClubs(), api.getEvents(), loadRecaps()
    ]);
    data = { clubs, events, recaps };
    renderSnapshot();
  } catch (err) {
    const noteEl = el('#about-stats-note');
    if (noteEl) noteEl.textContent = err.message;
  }
}

onLangChange(() => renderAll());
init();
