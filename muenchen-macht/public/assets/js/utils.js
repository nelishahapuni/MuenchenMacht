import { CATEGORY, DAY, label } from './labels.js';

export const el = (sel, root = document) => root.querySelector(sel);
export const els = (sel, root = document) => [...root.querySelectorAll(sel)];

export function formatDate(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: 'short', day: 'numeric', month: 'short', year: 'numeric'
  });
}
export function formatTime(iso) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' });
}
export const escapeHtml = (s) => String(s ?? '').replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function showError(container, err) {
  container.innerHTML = `<div class="notice notice-err">Could not load data: ${escapeHtml(err.message)}</div>`;
}

// One-time events (events.json) linked to a club by clubId.
export function eventCard(ev, clubName = '') {
  return `
  <article class="card">
    <img class="thumb" src="${ev.image}" alt="" loading="lazy"
         onerror="this.src='/assets/img/placeholder1.svg'">
    <div class="body">
      <div class="tags">
        <span class="badge badge-accent">${escapeHtml(ev.category)}</span>
        ${ev.price === 0 ? '<span class="badge">Free</span>' : `<span class="badge">${ev.price} ${escapeHtml(ev.currency)}</span>`}
      </div>
      <h3>${escapeHtml(ev.title)}</h3>
      <p>${escapeHtml(ev.summary)}</p>
      <p class="muted"><small>${formatDate(ev.startsAt)} · ${formatTime(ev.startsAt)} · ${escapeHtml(ev.venue)}</small></p>
      <div class="foot">
        <span class="muted"><small>${escapeHtml(clubName)}</small></span>
      </div>
    </div>
  </article>`;
}

// Clubs from the richer clubs.json. Shows next recurring session as a preview.
export function clubCard(club) {
  const nextSlot = (club.schedules || []).find(s => s.season?.isActiveNow) || club.schedules?.[0];
  const disciplines = (club.tags?.discipline || []).slice(0, 2).map(d =>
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
      ${nextSlot ? `
        <p class="muted"><small>
          Next: <strong>${escapeHtml(nextSlot.groupName)}</strong> ·
          ${DAY[nextSlot.dayOfWeek] || nextSlot.dayOfWeek} ${escapeHtml(nextSlot.startTime)}–${escapeHtml(nextSlot.endTime)} ·
          ${escapeHtml(nextSlot.location.district)}
        </small></p>` : ''}
      <div class="foot">
        <span class="muted"><small>${escapeHtml(club.membership?.feeMonthly || '')}</small></span>
        ${club.websiteUrl ? `<a class="btn btn-ghost btn-sm" href="${club.websiteUrl}" target="_blank" rel="noopener">Website</a>` : ''}
      </div>
    </div>
  </article>`;
}
