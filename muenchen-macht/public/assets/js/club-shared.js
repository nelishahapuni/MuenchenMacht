import { escapeHtml } from './utils.js';

export const e = escapeHtml;

export const profile = (id, slot = '') =>
  `/club.html?id=${encodeURIComponent(id)}${slot ? `&slot=${encodeURIComponent(slot)}` : ''}`;

export const safeUrl = value => {
  try {
    const u = new URL(value);
    return ['https:', 'http:'].includes(u.protocol) ? u.href : '';
  } catch {
    return '';
  }
};

export const safeImageUrl = value => {
  if (typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')) {
    return value;
  }
  return safeUrl(value);
};

export const img = c =>
  `<img class="mc-img" src="${e(safeImageUrl(c.imageUrl) || '/assets/img/club-fallback.svg')}" alt="" loading="lazy">`;

export const wireImages = root =>
  root.querySelectorAll('img').forEach(i =>
    i.addEventListener(
      'error',
      () => {
        if (!i.src.endsWith('/assets/img/club-fallback.svg')) {
          i.src = '/assets/img/club-fallback.svg';
        }
      },
      { once: true }
    )
  );

export const cats = {
  sports_club: 'Sport & Bewegung',
  social_volunteering: 'Ehrenamt & Soziales',
  civic_emergency: 'Rettung & Feuerwehr',
  neighborhood_culture: 'Kultur & Nachbarschaft',
  youth_family: 'Kinder & Jugend'
};

export const days = {
  Monday: 'Montag',
  Tuesday: 'Dienstag',
  Wednesday: 'Mittwoch',
  Thursday: 'Donnerstag',
  Friday: 'Freitag',
  Saturday: 'Samstag',
  Sunday: 'Sonntag'
};

export const states = {
  open: 'Freie Plätze',
  waitlist: 'Warteliste',
  closed: 'Keine Aufnahme',
  unknown: 'Verfügbarkeit anfragen'
};

export const date = v => {
  const d = new Date(v);
  return Number.isNaN(+d)
    ? ''
    : new Intl.DateTimeFormat('de-DE', { dateStyle: 'medium', timeZone: 'Europe/Berlin' }).format(d);
};

export const status = s => {
  const k = Object.hasOwn(states, s.availability?.status) ? s.availability.status : 'unknown';
  const places = k === 'open' && Number.isFinite(s.availability?.availablePlaces)
    ? ` · ${s.availability.availablePlaces} frei`
    : '';
  return `<span class="mc-status ${k}">${states[k]}${places}</span>`;
};
