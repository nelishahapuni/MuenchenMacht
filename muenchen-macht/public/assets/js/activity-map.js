// Folder-tab view switcher (List default / Map view) synced with activity-filters.js.
// Uses Leaflet + OpenStreetMap/Carto tiles when online and falls back gracefully
// to an interactive SVG Munich-region map if Leaflet is unavailable offline.
import { escapeHtml as e } from './utils.js';
import { labels, days } from './activity-taxonomy.js';
import { safeImageUrl } from './club-shared.js';
import { getLang, onLangChange } from './i18n.js';

const $ = s => document.querySelector(s);

const COPY = {
  de: {
    listTab: 'Liste',
    mapTab: 'Karte',
    dayLabels: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    legendOpen: 'Freie Plätze',
    legendWaitlist: 'Warteliste',
    legendOther: 'Anfragen / Voll',
    legendHint: 'Klicke eine Markierung an, um Details mit Bild anzuzeigen',
    prompt: 'Klicke auf eine Markierung auf der Karte, um die Angebote an diesem Ort mit Bild und Details anzuzeigen.',
    emptyMap: 'Für die aktuelle Filterauswahl gibt es keine Orte auf der Karte.',
    groupsHere: (n) => (n === 1 ? '1 Angebot an diesem Ort' : `${n} Angebote an diesem Ort`),
    timeSuffix: ' Uhr',
    feeFallback: 'Kosten anfragen',
    trialTag: ' · Schnuppern möglich',
    walkMin: (m) => `${m} Min. Fußweg`,
    viewDetails: 'Details & Kontakt →',
    statusNames: {
      open: 'Freie Plätze',
      waitlist: 'Warteliste',
      closed: 'Keine Aufnahme',
      unknown: 'Verfügbarkeit anfragen'
    },
    openSpotsCap: (a, c) => `Freie Plätze (${a}/${c})`,
    openSpots: (a) => `Freie Plätze (${a})`,
    offlineBadge: 'Offline-Kartenansicht (schematisch)'
  },
  en: {
    listTab: 'List',
    mapTab: 'Map',
    dayLabels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    legendOpen: 'Open spots',
    legendWaitlist: 'Waitlist',
    legendOther: 'Check / Full',
    legendHint: 'Click any marker to preview matching groups with photo below',
    prompt: 'Click a marker on the map to view the groups meeting at that location with photos and details below.',
    emptyMap: 'No locations match the current filters.',
    groupsHere: (n) => (n === 1 ? '1 group at this location' : `${n} groups at this location`),
    timeSuffix: '',
    feeFallback: 'Fee on request',
    trialTag: ' · Free trial',
    walkMin: (m) => `${m} min walk`,
    viewDetails: 'Details & contact →',
    statusNames: {
      open: 'Open spots',
      waitlist: 'Waitlist',
      closed: 'Closed',
      unknown: 'Check availability'
    },
    openSpotsCap: (a, c) => `Open spots (${a}/${c})`,
    openSpots: (a) => `Open spots (${a})`,
    offlineBadge: 'Offline schematic map view'
  }
};

const t = () => COPY[getLang()] || COPY.de;

let activeView = 'list';
let currentResults = [];
let clusters = [];
let selectedClusterKey = '';
let leafletMap = null;
let markerLayer = null;
let markerMap = new Map();

function clusterByLocation(results) {
  const map = new Map();
  for (const r of results) {
    const loc = r.s.location || {};
    if (typeof loc.lat !== 'number' || typeof loc.lng !== 'number') continue;
    const key = `${loc.lat.toFixed(4)},${loc.lng.toFixed(4)}`;
    if (!map.has(key)) {
      map.set(key, {
        key,
        lat: loc.lat,
        lng: loc.lng,
        name: loc.name || loc.district || loc.municipality || '',
        address: loc.address || '',
        place: loc.district || loc.municipality || '',
        items: []
      });
    }
    map.get(key).items.push(r);
  }
  return [...map.values()];
}

function clusterTone(cluster) {
  const statuses = cluster.items.map(r => r.s.availability?.status || 'unknown');
  if (statuses.includes('open')) return 'open';
  if (statuses.includes('waitlist')) return 'waitlist';
  return 'other';
}

function formatStatus(availability) {
  const c = t();
  const status = availability?.status || 'unknown';
  if (status === 'open' && typeof availability?.availablePlaces === 'number' && availability.availablePlaces > 0) {
    return typeof availability.capacity === 'number'
      ? c.openSpotsCap(availability.availablePlaces, availability.capacity)
      : c.openSpots(availability.availablePlaces);
  }
  return c.statusNames[status] || c.statusNames.unknown;
}

function updateTabChrome() {
  const c = t();
  const listLabel = $('#mm-tab-list-label');
  const mapLabel = $('#mm-tab-map-label');
  const listCount = $('#mm-tab-list-count');
  const mapCount = $('#mm-tab-map-count');
  if (listLabel) listLabel.textContent = c.listTab;
  if (mapLabel) mapLabel.textContent = c.mapTab;
  if (listCount) listCount.textContent = String(currentResults.length);
  if (mapCount) mapCount.textContent = String(clusters.length);

  const legend = $('#mm-map-legend');
  if (legend) {
    legend.innerHTML = `
      <span class="mm-legend-item"><span class="mm-legend-dot mm-legend-dot--open"></span>${e(c.legendOpen)}</span>
      <span class="mm-legend-item"><span class="mm-legend-dot mm-legend-dot--waitlist"></span>${e(c.legendWaitlist)}</span>
      <span class="mm-legend-item"><span class="mm-legend-dot mm-legend-dot--other"></span>${e(c.legendOther)}</span>
      <span style="margin-left:auto">${e(c.legendHint)}</span>`;
  }
}

function renderSelectedDetail() {
  const host = $('#mm-map-detail');
  if (!host) return;
  const c = t();

  if (!clusters.length) {
    host.innerHTML = `<div class="mm-map-prompt">${e(c.emptyMap)}</div>`;
    return;
  }

  const cluster = clusters.find(cl => cl.key === selectedClusterKey);
  if (!cluster) {
    host.innerHTML = `<div class="mm-map-prompt">${e(c.prompt)}</div>`;
    return;
  }

  host.innerHTML = `
    <div class="mm-map-detail-head">
      <div>
        <h3>${e(cluster.name || cluster.place)}</h3>
        <p>${e(cluster.address || cluster.place)} · ${e(c.groupsHere(cluster.items.length))}</p>
      </div>
    </div>
    <div class="mm-map-cards">
      ${cluster.items.map(({ club, s, disciplines }) => {
        const status = s.availability?.status || 'unknown';
        const dayIdx = days.indexOf(s.dayOfWeek);
        const dayText = dayIdx >= 0 ? c.dayLabels[dayIdx] : s.dayOfWeek;
        const feeText = club.membership?.feeMonthly || c.feeFallback;
        const trialText = (s.freeTrial ?? club.trial?.freeTrial) ? c.trialTag : '';
        const transit = s.location?.transit;
        const transitText = transit
          ? `${transit.line} ${transit.stop} (${c.walkMin(transit.walkMinutes)})`
          : '';
        const imgSrc = safeImageUrl(club.imageUrl) || '/assets/img/club-fallback.svg';
        const href = `/club.html?id=${encodeURIComponent(club.clubId)}${s.id ? `&slot=${encodeURIComponent(s.id)}` : ''}`;

        return `
          <article class="mm-map-card">
            <img
              class="mm-map-card__img"
              src="${e(imgSrc)}"
              alt="${e(club.name)}"
              loading="lazy"
              onerror="this.src='/assets/img/club-fallback.svg'"
            >
            <div class="mm-map-card__body">
              <div class="mm-category">${e(disciplines.map(d => labels[d] || d).join(' · '))}</div>
              <h4>${e(s.groupName)}</h4>
              <p class="mm-map-card__club">${e(club.name)}</p>
              <p class="mm-map-card__meta">◷ ${e(dayText)} · ${e(s.startTime)}–${e(s.endTime)}${e(c.timeSuffix)}</p>
              ${transitText ? `<p class="mm-map-card__meta">⌖ ${e(transitText)}</p>` : ''}
              <p class="mm-map-card__meta">${e(feeText)}${e(trialText)}</p>
              <div class="mm-map-card__foot">
                <span class="mm-status ${e(status)}">${e(formatStatus(s.availability))}</span>
                <a href="${href}">${e(c.viewDetails)}</a>
              </div>
            </div>
          </article>`;
      }).join('')}
    </div>`;
}

function makePinIcon(cluster, isSelected) {
  const tone = clusterTone(cluster);
  const count = cluster.items.length;
  const cls = `mm-pin${tone === 'waitlist' ? ' mm-pin--waitlist' : tone === 'other' ? ' mm-pin--other' : ''}${isSelected ? ' is-selected' : ''}`;
  return window.L.divIcon({
    className: 'mm-pin-wrap',
    html: `<div class="${cls}"><span>${count > 1 ? count : '•'}</span></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30]
  });
}

function selectCluster(key, scrollIntoView = false) {
  selectedClusterKey = key;
  if (leafletMap && window.L) {
    for (const cl of clusters) {
      const m = markerMap.get(cl.key);
      if (m) m.setIcon(makePinIcon(cl, cl.key === selectedClusterKey));
    }
  } else {
    renderSvgFallback();
  }
  renderSelectedDetail();
  if (scrollIntoView) {
    $('#mm-map-detail')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
}

function renderLeafletMap(fit = true) {
  const canvas = $('#mm-map-canvas');
  if (!canvas || !window.L) return false;

  if (!leafletMap) {
    canvas.innerHTML = '';
    leafletMap = window.L.map(canvas, {
      center: [48.137, 11.576],
      zoom: 12,
      scrollWheelZoom: false
    });
    window.L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(leafletMap);
    markerLayer = window.L.layerGroup().addTo(leafletMap);
  }

  markerLayer.clearLayers();
  markerMap.clear();

  for (const cl of clusters) {
    const marker = window.L.marker([cl.lat, cl.lng], {
      icon: makePinIcon(cl, cl.key === selectedClusterKey),
      title: `${cl.name || cl.place} (${cl.items.length})`
    });
    marker.on('click', () => selectCluster(cl.key, true));
    marker.addTo(markerLayer);
    markerMap.set(cl.key, marker);
  }

  leafletMap.invalidateSize();
  if (fit && clusters.length) {
    const bounds = window.L.latLngBounds(clusters.map(cl => [cl.lat, cl.lng]));
    leafletMap.fitBounds(bounds, { padding: [44, 44], maxZoom: 14 });
  } else if (fit) {
    leafletMap.setView([48.137, 11.576], 11);
  }
  return true;
}

function renderSvgFallback() {
  const canvas = $('#mm-map-canvas');
  if (!canvas) return;
  const c = t();
  const minLat = 48.05, maxLat = 48.42, minLng = 11.40, maxLng = 11.93;
  const W = 900, H = 460;
  const projX = lng => 40 + ((lng - minLng) / (maxLng - minLng)) * (W - 80);
  const projY = lat => H - 36 - ((lat - minLat) / (maxLat - minLat)) * (H - 72);

  const pins = clusters.map(cl => {
    const x = projX(cl.lng).toFixed(1);
    const y = projY(cl.lat).toFixed(1);
    const tone = clusterTone(cl);
    const selected = cl.key === selectedClusterKey;
    const fill = selected ? '#c9624b' : (tone === 'open' ? '#247f84' : tone === 'waitlist' ? '#c88d2c' : '#6b7d80');
    const r = selected ? 14 : 11;
    return `
      <g class="mm-svg-pin" data-cluster-key="${e(cl.key)}" role="button" tabindex="0" aria-label="${e(cl.name || cl.place)}">
        <circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="#fff" stroke-width="2.5"></circle>
        <text x="${x}" y="${Number(y) + 4}" text-anchor="middle" fill="#fff" font-size="10" font-weight="700">${cl.items.length > 1 ? cl.items.length : '•'}</text>
      </g>`;
  }).join('');

  canvas.innerHTML = `
    <svg class="mm-svg-map" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">
      <rect width="${W}" height="${H}" fill="#e9f0ec"></rect>
      <path d="M 190 460 C 260 360, 310 270, 390 190 C 460 120, 560 70, 680 0" fill="none" stroke="#b9d8e4" stroke-width="14" stroke-linecap="round"></path>
      <circle cx="${projX(11.576).toFixed(1)}" cy="${projY(48.137).toFixed(1)}" r="88" fill="none" stroke="#d0ddd7" stroke-dasharray="6 6" stroke-width="2"></circle>
      <text x="${projX(11.576).toFixed(1)}" y="${(projY(48.137) + 4).toFixed(1)}" text-anchor="middle" fill="#5b7376" font-size="13" font-weight="600">München</text>
      <text x="16" y="24" fill="#5b7376" font-size="11">${e(c.offlineBadge)}</text>
      ${pins}
    </svg>`;

  canvas.querySelectorAll('[data-cluster-key]').forEach(el => {
    const pick = () => selectCluster(el.getAttribute('data-cluster-key'), true);
    el.addEventListener('click', pick);
    el.addEventListener('keydown', ev => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        pick();
      }
    });
  });
}

function renderMap(fit = true) {
  if (!renderLeafletMap(fit)) {
    renderSvgFallback();
  }
  renderSelectedDetail();
}

function setView(view) {
  activeView = view === 'map' ? 'map' : 'list';
  const listTab = $('#mm-tab-list');
  const mapTab = $('#mm-tab-map');
  const listPanel = $('#mm-view-list');
  const mapPanel = $('#mm-view-map');

  listTab?.classList.toggle('is-active', activeView === 'list');
  mapTab?.classList.toggle('is-active', activeView === 'map');
  listTab?.setAttribute('aria-selected', String(activeView === 'list'));
  mapTab?.setAttribute('aria-selected', String(activeView === 'map'));
  if (listPanel) listPanel.hidden = activeView !== 'list';
  if (mapPanel) mapPanel.hidden = activeView !== 'map';

  if (activeView === 'map') {
    requestAnimationFrame(() => renderMap(true));
  }
}

$('#mm-view-tabs')?.addEventListener('click', ev => {
  const btn = ev.target.closest('[data-view]');
  if (btn) setView(btn.dataset.view);
});

document.addEventListener('mm:activities-filtered', ev => {
  currentResults = ev.detail?.results || [];
  clusters = clusterByLocation(currentResults);
  if (selectedClusterKey && !clusters.some(cl => cl.key === selectedClusterKey)) {
    selectedClusterKey = '';
  }
  updateTabChrome();
  if (activeView === 'map') {
    renderMap(true);
  }
});

onLangChange(() => {
  updateTabChrome();
  if (activeView === 'map') {
    renderSelectedDetail();
    if (!window.L) renderSvgFallback();
  }
});

if (Array.isArray(window.__mmLastFiltered)) {
  currentResults = window.__mmLastFiltered;
  clusters = clusterByLocation(currentResults);
}
updateTabChrome();
