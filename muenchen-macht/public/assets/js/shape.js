// Turns the flat values a form produces into the record shapes used by
// data/events.json and data/clubs.json.
//
// server.js does the same job independently — a browser can send anything, so
// the server never trusts the shape it is handed. This copy is what the
// offline fallback in offline-store.js uses when no server is listening.
const text = (v) => String(v ?? '').trim();
const cut = (v, max) => text(v).slice(0, max);

/** "beginner, intro" or ["beginner","intro"] -> ["beginner","intro"] */
export const list = (v, max = 12) =>
  (Array.isArray(v) ? v : text(v).split(','))
    .map(text).filter(Boolean).slice(0, max);

const num = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

/** Flat event form -> one entry for data/events.json (id added by the caller). */
export function buildEvent(form) {
  return {
    title: cut(form.title, 140),
    clubId: text(form.clubId) || null,
    category: cut(form.category, 40) || 'Community',
    startsAt: cut(form.startsAt, 25),
    endsAt: cut(form.endsAt, 25),
    venue: cut(form.venue, 140),
    price: Math.round(Math.max(0, num(form.price)) * 100) / 100,
    currency: (cut(form.currency, 3) || 'EUR').toUpperCase(),
    seatsLeft: Math.max(0, Math.round(num(form.seatsLeft))),
    // image / images are attached by offline-store.js from the uploaded files.
    summary: cut(form.summary, 400),
    tags: list(form.tags, 8).map(t => cut(t, 30))
  };
}

/** One session block of the club form -> one entry in club.schedules. */
function buildSchedule(s) {
  const groupName = cut(s.groupName, 120) || 'Open session';
  return {
    groupName,
    dayOfWeek: DAYS.includes(text(s.dayOfWeek)) ? text(s.dayOfWeek) : 'Saturday',
    startTime: cut(s.startTime, 5) || '18:00',
    endTime: cut(s.endTime, 5) || '20:00',
    ageGroup: cut(s.ageGroup, 30) || 'adults',
    gender: cut(s.gender, 30) || 'all-genders',
    skillLevel: cut(s.skillLevel, 30) || 'beginner',
    season: {
      type: cut(s.seasonType, 30) || 'year_round',
      isActiveNow: s.isActiveNow !== false
    },
    whatToBring: list(s.whatToBring, 10).map(v => cut(v, 60)),
    description: cut(s.description, 500) || `Session for ${groupName}.`,
    location: {
      name: cut(s.locationName, 140) || 'To be announced',
      address: cut(s.address, 200) || 'München',
      district: cut(s.district, 80) || 'München',
      lat: num(s.lat, 48.1374),        // Marienplatz, when nothing better is given
      lng: num(s.lng, 11.5755),
      transit: {
        stop: cut(s.transitStop, 80) || 'Nearest stop',
        line: cut(s.transitLine, 60) || 'MVV',
        walkMinutes: Math.max(0, Math.round(num(s.walkMinutes, 5)))
      }
    }
  };
}

/** Flat club form -> one entry for data/clubs.json (clubId added by the caller). */
export function buildClub(form) {
  const languages = list(form.languages, 6).map(v => cut(v, 5).toLowerCase());
  return {
    name: cut(form.name, 140),
    shortDescription: cut(form.shortDescription, 300),
    fullDescription: cut(form.fullDescription, 1500),
    category: cut(form.category, 40) || 'neighborhood_culture',
    languages: languages.length ? languages : ['de'],
    tags: {
      level: list(form.level, 6).map(v => cut(v, 40)),
      audience: list(form.audience, 8).map(v => cut(v, 40)),
      discipline: list(form.discipline, 6).map(v => cut(v, 40)),
      vibe: list(form.vibe, 6).map(v => cut(v, 40))
    },
    trial: {
      freeTrial: form.freeTrial === true || text(form.freeTrial) === 'on',
      trialDetails: cut(form.trialDetails, 400),
      howToJoin: cut(form.howToJoin, 600),
      contact: {
        role: cut(form.contactRole, 80),
        name: cut(form.contactName, 120),
        email: cut(form.contactEmail, 160).toLowerCase(),
        phone: cut(form.contactPhone, 40)
      }
    },
    membership: {
      feeMonthly: cut(form.feeMonthly, 120) || 'see website',
      equipmentProvided: cut(form.equipmentProvided, 400),
      registrationUrl: cut(form.registrationUrl, 300)
    },
    schedules: (Array.isArray(form.schedules) ? form.schedules : []).slice(0, 6).map(buildSchedule),
    // image / images are attached by offline-store.js from the uploaded files.
    websiteUrl: cut(form.websiteUrl, 300)
  };
}
