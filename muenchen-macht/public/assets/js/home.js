import { api } from './api.js';
import { el, eventCard, clubCard, showError } from './utils.js';

async function init() {
  const upcoming = el('#upcoming');
  try {
    const [events, clubs, organizers] = await Promise.all([
      api.getEvents(), api.getClubs(), api.getOrganizers()
    ]);
    const clubName = id => (clubs.find(c => c.clubId === id) || {}).name || '';
    const sessions = clubs.reduce((n, c) => n + (c.schedules?.length || 0), 0);
    const districts = new Set(clubs.flatMap(c => (c.schedules || []).map(s => s.location.district)));

    el('#stats').innerHTML = [
      ['Upcoming events', events.length],
      ['Active clubs', clubs.length],
      ['Weekly sessions', sessions],
      ['Districts covered', districts.size]
    ].map(([k, v]) => `<div class="stat"><b>${v}</b><span class="muted">${k}</span></div>`).join('');

    upcoming.innerHTML = [...events]
      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
      .slice(0, 4)
      .map(ev => eventCard(ev, clubName(ev.clubId))).join('');

    el('#popular-clubs').innerHTML = [...clubs]
      .sort((a, b) => (b.schedules?.length || 0) - (a.schedules?.length || 0))
      .slice(0, 3)
      .map(clubCard).join('');
  } catch (err) {
    showError(upcoming, err);
  }
}
init();
