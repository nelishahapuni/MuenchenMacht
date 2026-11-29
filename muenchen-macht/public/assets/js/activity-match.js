import { days, disciplineAliases } from './activity-taxonomy.js';

export const ageRanges = {
  kids: [0, 12],
  teens: [13, 17],
  adults: [18, 64],
  seniors: [65, Infinity]
};

const districtAliases = {
  Pasing: 'Pasing-Obermenzing',
  Riem: 'Trudering-Riem',
  Trudering: 'Trudering-Riem',
  Haidhausen: 'Au-Haidhausen',
  Neuhausen: 'Neuhausen-Nymphenburg',
  Westend: 'Schwanthalerhöhe',
  Obersendling: 'Thalkirchen-Obersendling-Forstenried-Fürstenried-Solln'
};

function normalizeDiscipline(d) {
  return disciplineAliases[d] || d;
}

export function flatten(clubs) {
  return (clubs || []).flatMap(club => (club.schedules || []).map(s => {
    const l = s.location || {};
    const municipality = l.municipality || (/\bMünchen\s*$/i.test(l.address || '') ? 'München' : l.district || 'Unbekannt');
    const district = districtAliases[l.district] || l.district || 'Unbekannt';
    const area = municipality === 'München' ? 'München' : (l.administrativeDistrict || municipality);
    const place = municipality === 'München' ? district : municipality;
    const rawDisciplines = s.discipline ? [s.discipline] : (club.tags?.discipline || []);
    const disciplines = [...new Set(rawDisciplines.map(normalizeDiscipline))];
    return {
      club,
      s,
      area,
      place,
      locationKey: JSON.stringify([area, place]),
      disciplines
    };
  }));
}

export const minutes = t => {
  const [h, m] = String(t).split(':').map(Number);
  return h * 60 + m;
};

export function matchesTime(s, slots) {
  if (!slots.size) return true;
  const d = days.indexOf(s.dayOfWeek);
  const a = minutes(s.startTime);
  const b = minutes(s.endTime);
  if (d < 0 || !Number.isFinite(a) || !Number.isFinite(b) || b <= a || a < 0 || b > 1440) return false;
  for (let i = Math.floor(a / 30); i < Math.ceil(b / 30); i++) {
    if (!slots.has(d * 48 + i)) return false;
  }
  return true;
}

export function matches(r, f) {
  const { s, club } = r;

  // Exclude inactive seasonal schedules using the stored flag.
  if (s.season?.isActiveNow === false) return false;

  // Age matching at individual schedule level (never treat unknown ageRange as all-ages).
  if (f.age) {
    const target = ageRanges[f.age];
    const hasExplicitRange = s.ageRange && (typeof s.ageRange.min === 'number' || typeof s.ageRange.max === 'number');
    const range = hasExplicitRange
      ? [s.ageRange.min ?? 0, s.ageRange.max ?? Infinity]
      : (s.ageGroup === 'all-ages' ? [0, Infinity] : ageRanges[s.ageGroup]);
    if (!target || !range || range[0] > target[1] || range[1] < target[0]) return false;
  }

  // Activity / discipline filter at individual schedule level.
  if (f.types.size && !r.disciplines.some(x => f.types.has(x))) return false;

  // Location filter at individual schedule level.
  if (f.places.size && !f.places.has(r.locationKey) && !f.places.has(JSON.stringify([r.area, '*']))) return false;

  // Full-duration weekly timetable slot matching at individual schedule level.
  if (!matchesTime(s, f.slots)) return false;

  // Strict availability filter: never treat missing/unknown availability as open.
  if (f.available) {
    const status = s.availability?.status || 'unknown';
    if (status !== f.available) return false;
  }

  // Monthly cost filter: unknown/non-numeric fees are excluded when a price cap is active.
  if (f.price !== '') {
    const fee = s.feeMonthlyAmount ?? club.membership?.feeMonthlyAmount;
    if (typeof fee !== 'number' || !Number.isFinite(fee) || fee > Number(f.price)) return false;
  }

  if (f.trial && (s.freeTrial ?? club.trial?.freeTrial) !== true) return false;
  if (f.beginner && !['beginner', 'all-levels'].includes(s.skillLevel)) return false;
  if (f.english && !((s.languages || club.languages || []).includes('en'))) return false;

  return true;
}
