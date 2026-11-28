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
export const escapeHtml = (s) => String(s).replace(/[&<>"']/g,
  c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function showError(container, err) {
  container.innerHTML = `<div class="notice notice-err">Could not load data: ${escapeHtml(err.message)}</div>`;
}

export function eventCard(ev, clubName = '') {
  return `
  <article class="card">
    <img class="thumb" src="${ev.image}" alt="" loading="lazy">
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
        <span class="badge">${ev.seatsLeft} seats left</span>
      </div>
    </div>
  </article>`;
}

export function clubCard(club) {
  return `
  <article class="card">
    <img class="thumb" src="${club.image}" alt="" loading="lazy">
    <div class="body">
      <span class="badge badge-accent">${escapeHtml(club.category)}</span>
      <h3>${escapeHtml(club.name)}</h3>
      <p>${escapeHtml(club.description)}</p>
      <div class="foot">
        <span class="muted"><small>${club.members} members</small></span>
        <a class="btn btn-ghost btn-sm" href="/clubs.html#${club.id}">Details</a>
      </div>
    </div>
  </article>`;
}
