import { api } from './api.js';
import { el, escapeHtml, showError, formatDate } from './utils.js';

let clubs = [], organizers = [], events = [];

function card(club) {
  const org = organizers.find(o => o.id === club.organizerId);
  const upcoming = events
    .filter(e => e.clubId === club.id)
    .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
    .slice(0, 2);

  return `
  <article class="card" id="${club.id}">
    <img class="thumb" src="${club.image}" alt="" loading="lazy">
    <div class="body">
      <span class="badge badge-accent">${escapeHtml(club.category)}</span>
      <h3>${escapeHtml(club.name)}</h3>
      <p>${escapeHtml(club.description)}</p>
      <p class="muted"><small>Since ${club.foundedYear} · ${club.members} members${org ? ` · run by ${escapeHtml(org.name)}` : ''}</small></p>
      ${upcoming.length ? `<p class="muted"><small>Next: ${upcoming.map(e =>
        `<a href="/events.html?q=${encodeURIComponent(e.title)}">${escapeHtml(e.title)}</a> (${formatDate(e.startsAt)})`
      ).join(', ')}</small></p>` : '<p class="muted"><small>No events scheduled.</small></p>'}
      <div class="foot">
        <a class="btn btn-ghost btn-sm" href="/events.html?club=${club.id}">All events</a>
        ${org ? `<a class="btn btn-ghost btn-sm" href="mailto:${escapeHtml(org.email)}">Contact</a>` : ''}
      </div>
    </div>
  </article>`;
}

function render() {
  const q = el('#q').value.trim().toLowerCase();
  const cat = el('#category').value;
  const list = clubs.filter(c =>
    (!cat || c.category === cat) &&
    (!q || `${c.name} ${c.description}`.toLowerCase().includes(q)));

  el('#count').textContent = `${list.length} of ${clubs.length} clubs`;
  el('#club-list').innerHTML = list.length
    ? list.map(card).join('')
    : `<p class="muted">No clubs match that search.</p>`;
}

async function init() {
  try {
    [clubs, organizers, events] = await Promise.all([
      api.getClubs(), api.getOrganizers(), api.getEvents()
    ]);
    el('#category').insertAdjacentHTML('beforeend',
      [...new Set(clubs.map(c => c.category))].sort()
        .map(c => `<option value="${c}">${c}</option>`).join(''));
    ['#q', '#category'].forEach(sel => el(sel).addEventListener('input', render));
    render();
    if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
  } catch (err) {
    showError(el('#club-list'), err);
  }
}
init();
