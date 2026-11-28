import { api } from './api.js';
import { el, escapeHtml, showError } from './utils.js';

async function init() {
  const wrap = el('#organizers');
  try {
    const [clubs, organizers, events] = await Promise.all([
      api.getClubs(), api.getOrganizers(), api.getEvents()
    ]);

    el('#about-stats').innerHTML = [
      ['Clubs listed', clubs.length],
      ['Events this term', events.length],
      ['Founded', Math.min(...clubs.map(c => c.foundedYear))]
    ].map(([k, v]) => `<div class="stat"><b>${v}</b><span class="muted">${k}</span></div>`).join('');

    wrap.innerHTML = organizers.map(o => {
      const club = clubs.find(c => c.id === o.clubId);
      return `
      <article class="card">
        <div class="body">
          <img src="${o.avatar}" alt="" width="72" height="72">
          <h3>${escapeHtml(o.name)}</h3>
          <p>${escapeHtml(o.role)}${club ? ` · ${escapeHtml(club.name)}` : ''}</p>
          <div class="foot"><a href="mailto:${escapeHtml(o.email)}">${escapeHtml(o.email)}</a></div>
        </div>
      </article>`;
    }).join('');
  } catch (err) {
    showError(wrap, err);
  }
}
init();
