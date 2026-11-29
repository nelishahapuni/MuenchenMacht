import { api } from './api.js';
import { labels as disciplineLabels } from './activity-taxonomy.js';
import { e, profile, img, wireImages, cats } from './club-shared.js';

const root = document.querySelector('#mc-content');

// Existing links from bookmarks or older pages (/clubs.html#club-001) redirect seamlessly.
const legacy = () => {
  const id = location.hash.slice(1);
  if (/^club-\d+$/.test(id)) {
    location.replace(profile(id));
    return true;
  }
  return false;
};

window.addEventListener('hashchange', legacy);

async function init() {
  if (legacy()) return;
  try {
    const clubs = await api.getClubs();
    const categoryOptions = [...new Set(clubs.map(c => c.category))]
      .map(c => `<option value="${e(c)}">${e(cats[c] || c)}</option>`)
      .join('');

    root.innerHTML = `
      <div class="mc-kicker">MÜNCHEN MACHT · GEMEINSCHAFT</div>
      <h1>Vereine &amp; Initiativen</h1>
      <p class="mc-lead">Entdecke die Menschen und Organisationen, die München und Umgebung gemeinsam gestalten.</p>
      <div class="mc-callout">
        <div>
          <strong>Du suchst etwas, das in deinen Alltag passt?</strong>
          <p>Finde konkrete Gruppen nach Alter, Zeit, Ort und freien Plätzen.</p>
        </div>
        <a class="mc-btn" href="/discover.html">Angebote entdecken →</a>
      </div>
      <div class="mc-tools">
        <label>Verein suchen<input id="mc-q" type="search" placeholder="Name, Interesse oder Ort"></label>
        <label>Bereich<select id="mc-cat"><option value="">Alle Bereiche</option>${categoryOptions}</select></label>
      </div>
      <p id="mc-count" role="status"></p>
      <div class="mc-grid" id="mc-list"></div>`;

    const q = root.querySelector('#mc-q');
    const cat = root.querySelector('#mc-cat');

    function render() {
      const term = q.value.trim().toLocaleLowerCase('de');
      const list = clubs.filter(c => {
        if (cat.value && c.category !== cat.value) return false;
        if (!term) return true;
        const hay = [
          c.name,
          c.shortDescription,
          cats[c.category],
          ...(c.tags?.discipline || []).flatMap(d => [d, disciplineLabels[d] || '']),
          ...(c.schedules || []).flatMap(s => [s.location?.district, s.location?.municipality, s.groupName])
        ].filter(Boolean).join(' ').toLocaleLowerCase('de');
        return hay.includes(term);
      });

      root.querySelector('#mc-count').textContent =
        list.length === 1 ? '1 Organisation' : `${list.length} Organisationen`;

      const grid = root.querySelector('#mc-list');
      grid.innerHTML = list.length
        ? list.map(c => {
            const count = (c.schedules || []).length;
            const offerLabel = count === 1 ? '1 regelmäßiges Angebot' : `${count} regelmäßige Angebote`;
            const places = [...new Set((c.schedules || []).map(s => s.location?.municipality || s.location?.district).filter(Boolean))].join(' · ');
            return `<article class="mc-card">
              ${img(c)}
              <div class="mc-card-body">
                <div class="mc-kicker">${e(cats[c.category] || c.category)}</div>
                <h2><a href="${profile(c.clubId)}">${e(c.name)}</a></h2>
                <p>${e(c.shortDescription)}</p>
                <p class="mc-muted">${offerLabel}${places ? ` · ${e(places)}` : ''}</p>
                <a class="mc-link" href="${profile(c.clubId)}">Vereinsprofil →</a>
              </div>
            </article>`;
          }).join('')
        : '<p>Keine Vereine gefunden.</p>';
      wireImages(grid);
    }

    q.addEventListener('input', render);
    cat.addEventListener('change', render);
    render();
  } catch (err) {
    root.textContent = 'Vereine konnten nicht geladen werden: ' + err.message;
  }
}

init();
