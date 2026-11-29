import { api } from './api.js';
import { CONFIG } from './config.js';
import { e, safeUrl, img, wireImages, cats, days, status, date } from './club-shared.js';

const root = document.querySelector('#mc-content');
const params = new URLSearchParams(location.search);
const text = (v, fallback = 'Nicht angegeben') => e(v ?? fallback);

const website = (v, label) =>
  safeUrl(v)
    ? `<a class="mc-btn mc-outline" href="${e(safeUrl(v))}" target="_blank" rel="noopener noreferrer">${label} ↗</a>`
    : '';

async function loadRecaps() {
  if (api.getRecaps) return api.getRecaps();
  const r = await fetch(
    CONFIG.MODE === 'mock' ? `${CONFIG.MOCK_BASE}/recaps.json` : `${CONFIG.API_BASE}/recaps`
  );
  if (!r.ok) throw Error('Rückblicke nicht verfügbar');
  return r.json();
}

function formatAgeText(ar) {
  if (!ar) return '';
  const hasMin = typeof ar.min === 'number' && Number.isFinite(ar.min);
  const hasMax = typeof ar.max === 'number' && Number.isFinite(ar.max);
  if (!hasMin && !hasMax) return '';
  if (ar.min === 0 && !hasMax) return '<p>Alter: Alle Altersgruppen</p>';
  if (hasMin && hasMax) return `<p>Alter: ${e(ar.min)}–${e(ar.max)} Jahre</p>`;
  if (hasMin) return `<p>Alter: ab ${e(ar.min)} Jahren</p>`;
  return `<p>Alter: bis ${e(ar.max)} Jahre</p>`;
}

function formatLocationLine(loc) {
  if (!loc) return 'Nicht angegeben';
  const region = loc.district
    ? (loc.municipality && loc.municipality !== 'München' && loc.municipality !== loc.district
        ? `${loc.district} (${loc.municipality})`
        : loc.district)
    : (loc.municipality || '');
  return [loc.name, region].filter(Boolean).join(' · ') || 'Nicht angegeben';
}

function group(s, selectedSlotId) {
  const isSelected = Boolean(selectedSlotId && s.id === selectedSlotId);
  const transit = s.location?.transit;
  const transitHtml = transit
    ? `<p class="mc-muted">${e(transit.line)} ${e(transit.stop)} (${e(transit.walkMinutes)} Min. Fußweg)</p>`
    : '';
  return `<article class="mc-group${isSelected ? ' mc-selected' : ''}" id="${e(s.id)}">
    ${isSelected ? '<div class="mc-selected-badge">Ausgewähltes Angebot</div>' : ''}
    <div class="mc-group-top">
      <h3>${text(s.groupName)}</h3>
      ${status(s)}
    </div>
    <p><strong>${text(days[s.dayOfWeek] || s.dayOfWeek)} · ${text(s.startTime)}–${text(s.endTime)} Uhr</strong></p>
    <p>${e(formatLocationLine(s.location))}</p>
    ${s.location?.address ? `<p>${e(s.location.address)}</p>` : ''}
    ${transitHtml}
    ${formatAgeText(s.ageRange)}
    ${s.season?.isActiveNow === false ? '<p class="mc-muted">Derzeit außerhalb der Saison</p>' : ''}
    ${s.description ? `<p>${e(s.description)}</p>` : ''}
    ${s.whatToBring?.length ? `<p><strong>Mitbringen:</strong> ${e(s.whatToBring.join(', '))}</p>` : ''}
    ${s.availability?.lastUpdated ? `<small>Stand: ${date(s.availability.lastUpdated)}</small>` : ''}
  </article>`;
}

async function init() {
  try {
    const id = params.get('id');
    const c = id ? await api.getClub(id) : null;
    if (!c) {
      root.innerHTML = '<h1>Verein nicht gefunden</h1><p class="mc-lead">Das angeforderte Vereinsprofil existiert nicht oder konnte nicht geladen werden.</p><p><a class="mc-btn" href="/clubs.html">Zur Vereinsübersicht</a></p>';
      return;
    }

    const t = c.trial || {};
    const m = c.membership || {};
    const contact = t.contact || {};
    const selectedSlot = params.get('slot') || '';
    const langNames = { de: 'Deutsch', en: 'Englisch' };

    document.title = `${c.name} · München Macht`;

    root.innerHTML = `
      <nav class="mc-back" aria-label="Zurück">
        <a href="/clubs.html">← Zurück zu allen Angeboten</a>
      </nav>
      <section class="mc-hero">
        <div>
          <div class="mc-kicker">${text(cats[c.category] || c.category)}</div>
          <h1>${text(c.name)}</h1>
          <p class="mc-lead">${text(c.shortDescription, '')}</p>
          <div class="mc-tags">
            ${(c.languages || []).map(l => `<span>${e(langNames[l] || l)}</span>`).join('')}
          </div>
          <div class="mc-actions">
            <a class="mc-btn" href="#kontakt">Kontakt aufnehmen</a>
            ${website(c.websiteUrl, 'Offizielle Website')}
          </div>
        </div>
        ${img(c)}
      </section>
      <div class="mc-columns">
        <div>
          <section class="mc-panel">
            <h2>Über uns</h2>
            <p>${text(c.fullDescription, '')}</p>
          </section>
          <section class="mc-panel">
            <h2>Regelmäßige Angebote</h2>
            <div class="mc-groups">
              ${(c.schedules || []).map(s => group(s, selectedSlot)).join('') || '<p>Keine Termine hinterlegt.</p>'}
            </div>
          </section>
          <section class="mc-panel" id="mc-events">
            <h2>Veranstaltungen</h2>
            <p>Wird geladen …</p>
          </section>
          <section class="mc-panel" id="mc-recaps">
            <h2>Vereinsleben &amp; Rückblicke</h2>
            <p>Wird geladen …</p>
          </section>
        </div>
        <aside>
          <section class="mc-panel" id="kontakt">
            <h2>Dein Kontakt</h2>
            <p><strong>${text(contact.name, 'Vereinskontakt')}</strong>${contact.role ? `<br>${e(contact.role)}` : ''}</p>
            ${contact.email
              ? `<p>E-Mail<br><a class="mc-contact" href="mailto:${e(encodeURIComponent(contact.email).replace(/%40/g, '@'))}">${e(contact.email)}</a></p>`
              : '<p>Keine E-Mail hinterlegt.</p>'}
            ${contact.phone
              ? `<p>Telefon<br><a class="mc-contact" href="tel:${e(contact.phone.replace(/[^+\d]/g, ''))}">${e(contact.phone)}</a></p>`
              : ''}
            ${website(c.websiteUrl, 'Zur Vereinswebsite')}
          </section>
          <section class="mc-panel">
            <h2>Mitmachen</h2>
            <p><strong>Mitgliedsbeitrag</strong><br>${text(m.feeMonthly)}</p>
            <p><strong>Probetraining</strong><br>${text(t.trialDetails)}</p>
            <p><strong>So steigst du ein</strong><br>${text(t.howToJoin)}</p>
            <p><strong>Leihmaterial</strong><br>${text(m.equipmentProvided)}</p>
            ${website(m.registrationUrl, 'Anmeldung / weitere Infos')}
          </section>
        </aside>
      </div>`;

    wireImages(root);

    if (selectedSlot) {
      const target = document.getElementById(selectedSlot);
      if (target && target.classList.contains('mc-group')) {
        target.classList.add('mc-selected');
        target.scrollIntoView({ block: 'center' });
      }
    }

    const [ev, rc] = await Promise.allSettled([api.getEvents(), loadRecaps()]);

    const now = new Date();
    const upcomingEvents = ev.status === 'fulfilled'
      ? ev.value
          .filter(x => x.clubId === c.clubId && (!x.status || x.status === 'upcoming') && new Date(x.date || x.startsAt) >= now)
          .sort((a, b) => new Date(a.date || a.startsAt) - new Date(b.date || b.startsAt))
      : [];

    root.querySelector('#mc-events').innerHTML =
      '<h2>Veranstaltungen</h2>' +
      (ev.status === 'rejected'
        ? '<p>Veranstaltungen momentan nicht verfügbar.</p>'
        : upcomingEvents
            .map(x => `<article class="mc-story">
              <h3>${text(x.title)}</h3>
              <p><strong>${date(x.date || x.startsAt)}</strong>${x.location?.name || x.venue ? ` · ${text(x.location?.name || x.venue, '')}` : ''}</p>
              <p>${text(x.description || x.summary, '')}</p>
            </article>`)
            .join('') || '<p>Derzeit keine kommenden Veranstaltungen.</p>');

    root.querySelector('#mc-recaps').innerHTML =
      '<h2>Vereinsleben &amp; Rückblicke</h2>' +
      (rc.status === 'rejected'
        ? '<p>Rückblicke momentan nicht verfügbar.</p>'
        : rc.value
            .filter(x => x.clubId === c.clubId)
            .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt))
            .map(x => `<article class="mc-story">
              <small>${date(x.publishedAt)}</small>
              <h3>${text(x.title)}</h3>
              <p>${text(x.description || x.summary, '')}</p>
              ${x.highlights?.length ? `<div class="mc-highlights">${x.highlights.map(h => `<span>${e(h)}</span>`).join('')}</div>` : ''}
            </article>`)
            .join('') || '<p>Noch keine Rückblicke veröffentlicht.</p>');
  } catch (err) {
    root.textContent = 'Vereinsprofil konnte nicht geladen werden: ' + err.message;
  }
}

init();
