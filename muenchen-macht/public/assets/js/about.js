import { api } from './api.js';
import { el, escapeHtml, showError } from './utils.js';
import { ROLE, label } from './labels.js';

async function init() {
  const wrap = el('#organizers');
  try {
    const [clubs, organizers, events] = await Promise.all([
      api.getClubs(), api.getOrganizers(), api.getEvents()
    ]);
    const disciplines = new Set(clubs.flatMap(c => c.tags?.discipline || []));

    el('#about-stats').innerHTML = [
      ['Clubs listed', clubs.length],
      ['One-off events', events.length],
      ['Disciplines', disciplines.size],
      ['Organizers', organizers.length]
    ].map(([k, v]) => `<div class="stat"><b>${v}</b><span class="muted">${k}</span></div>`).join('');

    wrap.innerHTML = organizers.map(o => `
      <article class="card">
        <div class="body">
          <div class="tags">
            <span class="badge badge-accent">${escapeHtml(label(ROLE, o.role))}</span>
            ${o.isVerified ? '<span class="badge badge-accent" title="Verified organizer">✓ Verified</span>' : ''}
          </div>
          <h3>${escapeHtml(o.name)}</h3>
          <p class="muted">${o.clubName ? escapeHtml(o.clubName) : 'Independent organizer'}</p>
          <div class="foot">
            <a href="mailto:${escapeHtml(o.email)}">${escapeHtml(o.email)}</a>
            ${o.phone ? `<span class="muted"><small>${escapeHtml(o.phone)}</small></span>` : ''}
          </div>
        </div>
      </article>`).join('');
  } catch (err) {
    showError(wrap, err);
  }
}
init();
