import { api } from './api.js';
import { el, eventCard, showError } from './utils.js';

let events = [], clubs = [];

function render() {
  const q = el('#q').value.trim().toLowerCase();
  const cat = el('#category').value;
  const club = el('#club').value;
  const sort = el('#sort').value;
  const clubName = id => (clubs.find(c => c.id === id) || {}).name || '';

  let list = events.filter(ev =>
    (!cat || ev.category === cat) &&
    (!club || ev.clubId === club) &&
    (!q || `${ev.title} ${ev.venue} ${ev.summary} ${ev.tags.join(' ')}`.toLowerCase().includes(q))
  );

  list.sort((a, b) =>
    sort === 'price' ? a.price - b.price
    : sort === 'title' ? a.title.localeCompare(b.title)
    : new Date(a.startsAt) - new Date(b.startsAt));

  el('#count').textContent = `${list.length} of ${events.length} events`;
  el('#event-list').innerHTML = list.length
    ? list.map(ev => eventCard(ev, clubName(ev.clubId))).join('')
    : `<p class="muted">Nothing matches those filters.</p>`;

  // Keep filters in the URL so a filtered view can be linked and reloaded.
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (cat) params.set('category', cat);
  if (club) params.set('club', club);
  if (sort !== 'date') params.set('sort', sort);
  history.replaceState(null, '', params.toString() ? `?${params}` : location.pathname);
}

async function init() {
  try {
    [events, clubs] = await Promise.all([api.getEvents(), api.getClubs()]);

    el('#category').insertAdjacentHTML('beforeend',
      [...new Set(events.map(e => e.category))].sort()
        .map(c => `<option value="${c}">${c}</option>`).join(''));
    el('#club').insertAdjacentHTML('beforeend',
      clubs.map(c => `<option value="${c.id}">${c.name}</option>`).join(''));

    const p = new URLSearchParams(location.search);
    el('#q').value = p.get('q') || '';
    el('#category').value = p.get('category') || '';
    el('#club').value = p.get('club') || '';
    el('#sort').value = p.get('sort') || 'date';

    ['#q', '#category', '#club', '#sort'].forEach(sel =>
      el(sel).addEventListener('input', render));
    el('#reset').addEventListener('click', () => {
      el('#q').value = ''; el('#category').value = '';
      el('#club').value = ''; el('#sort').value = 'date';
      render();
    });

    render();
  } catch (err) {
    showError(el('#event-list'), err);
  }
}
init();
