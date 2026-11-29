import { api } from './api.js';
import { el, escapeHtml, showError } from './utils.js';
import { CATEGORY, DAY, label } from './labels.js';

let clubs = [], events = [];

function detail(club) {
  const slots = (club.schedules || []).map(s => `
    <li>
      <strong>${escapeHtml(s.groupName)}</strong> -
      ${DAY[s.dayOfWeek] || s.dayOfWeek} ${escapeHtml(s.startTime)}–${escapeHtml(s.endTime)}
      · ${escapeHtml(s.skillLevel)} · ${escapeHtml(s.ageGroup)}
      <br><span class="muted"><small>${escapeHtml(s.location.name)}, ${escapeHtml(s.location.district)}
      - ${escapeHtml(s.location.transit.line)} ${escapeHtml(s.location.transit.stop)}
      (${s.location.transit.walkMinutes} min walk)</small></span>
    </li>`).join('');
  return slots ? `<details><summary>${club.schedules.length} session${club.schedules.length === 1 ? '' : 's'}</summary><ul class="schedule-list">${slots}</ul></details>` : '';
}

function card(club) {
  const upcoming = events
    .filter(e => e.clubId === club.clubId)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    .slice(0, 2);
  const disciplines = (club.tags?.discipline || []).map(d =>
    `<span class="badge">${escapeHtml(label({}, d))}</span>`).join('');

  return `
  <article class="card" id="${club.clubId}">
    <img class="thumb" src="${club.image || club.imageUrl}" alt="" loading="lazy"
         onerror="this.src='/assets/img/club-fallback.svg'">
    <div class="body">
      <div class="tags">
        <span class="badge badge-accent">${escapeHtml(label(CATEGORY, club.category))}</span>
        ${disciplines}
      </div>
      <h3>${escapeHtml(club.name)}</h3>
      <p>${escapeHtml(club.shortDescription)}</p>
      <p class="muted"><small>${escapeHtml(club.fullDescription)}</small></p>
      <p class="muted"><small>
        Fee: ${escapeHtml(club.membership?.feeMonthly || 'see website')} ·
        Trial: ${club.trial?.freeTrial ? 'free' : 'paid'} ·
        Languages: ${(club.languages || []).join(', ')}
      </small></p>
      ${detail(club)}
      ${upcoming.length ? `<p class="muted"><small>One-off events: ${upcoming.map(e =>
        `<a href="/events.html?q=${encodeURIComponent(e.title)}">${escapeHtml(e.title)}</a>`
      ).join(', ')}</small></p>` : ''}
      <div class="foot">
        ${club.trial?.contact ? `<a class="btn btn-ghost btn-sm" href="mailto:${escapeHtml(club.trial.contact.email)}">Contact ${escapeHtml(club.trial.contact.name)}</a>` : ''}
        ${club.websiteUrl ? `<a class="btn btn-sm" href="${club.websiteUrl}" target="_blank" rel="noopener">Website</a>` : ''}
      </div>
    </div>
  </article>`;
}

function render() {
  const q = el('#q').value.trim().toLowerCase();
  const cat = el('#category').value;
  const disc = el('#discipline').value;
  const dist = el('#district').value;

  const list = clubs.filter(c => {
    if (cat && c.category !== cat) return false;
    if (disc && !(c.tags?.discipline || []).includes(disc)) return false;
    if (dist && !(c.schedules || []).some(s => s.location.district === dist)) return false;
    if (q) {
      const hay = `${c.name} ${c.shortDescription} ${c.fullDescription} ${(c.tags?.discipline || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  el('#count').textContent = `${list.length} of ${clubs.length} clubs`;
  el('#club-list').innerHTML = list.length
    ? list.map(card).join('')
    : `<p class="muted">No clubs match those filters.</p>`;
}

async function init() {
  try {
    [clubs, events] = await Promise.all([api.getClubs(), api.getEvents()]);

    const addOpts = (sel, values, labelFn = v => v) =>
      el(sel).insertAdjacentHTML('beforeend',
        values.map(v => `<option value="${escapeHtml(v)}">${escapeHtml(labelFn(v))}</option>`).join(''));

    addOpts('#category',   [...new Set(clubs.map(c => c.category))].sort(),
            v => label(CATEGORY, v));
    addOpts('#discipline', [...new Set(clubs.flatMap(c => c.tags?.discipline || []))].sort(),
            v => label({}, v));
    addOpts('#district',   [...new Set(clubs.flatMap(c => (c.schedules || []).map(s => s.location.district)))].sort());

    ['#q', '#category', '#discipline', '#district'].forEach(sel =>
      el(sel).addEventListener('input', render));
    el('#reset')?.addEventListener('click', () => {
      el('#q').value = ''; el('#category').value = '';
      el('#discipline').value = ''; el('#district').value = '';
      render();
    });

    render();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  } catch (err) {
    showError(el('#club-list'), err);
  }
}
init();
