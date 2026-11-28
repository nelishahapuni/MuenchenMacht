// The ONLY module that knows where data comes from.
// Every page calls these functions, never fetch() directly.
//
// Reads come from the JSON files in /data (or a real API once CONFIG.MODE is
// flipped). Writes go to the POST endpoints in server.js, which append to
// those same JSON files. If no write endpoint answers — the folder published
// to a static host, say — writes fall back to offline-store.js and its records
// are layered on top of the reads, so the organizer flow still completes.
import { CONFIG } from './config.js';
import { offlineStore, overlay } from './offline-store.js';
import { buildEvent, buildClub } from './shape.js';

const cache = new Map();

async function request(resource) {
  if (cache.has(resource)) return cache.get(resource);

  const url = CONFIG.MODE === 'mock'
    ? `${CONFIG.MOCK_BASE}/${resource}.json`
    : `${CONFIG.API_BASE}/${resource}`;

  const p = (async () => {
    if (CONFIG.MODE === 'mock' && CONFIG.FAKE_LATENCY_MS) {
      await new Promise(r => setTimeout(r, CONFIG.FAKE_LATENCY_MS));
    }
    const res = await fetch(url, { headers: { Accept: 'application/json' } });
    if (!res.ok) throw new Error(`${res.status} ${res.statusText} for ${url}`);
    return res.json();
  })();

  cache.set(resource, p);
  return p;
}

/** Shipped records plus anything this browser added while offline. */
async function collection(resource) {
  const shipped = await request(resource);
  const extra = overlay()[resource] || [];
  return extra.length ? [...shipped, ...extra] : shipped;
}

/* ------------------------------------------------------------- write path -- */

/* Asked once per page load: is a server listening that can write files? */
let writable;
function canWrite() {
  writable ??= (async () => {
    try {
      const res = await fetch('/api/health', { headers: { Accept: 'application/json' } });
      return res.ok && (await res.json()).writable === true;
    } catch {
      return false;
    }
  })();
  return writable;
}

export const storageMode = async () => (await canWrite()) ? 'server' : 'browser';

async function post(path, payload) {
  const res = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || 'That could not be saved. Please try again.');
  return data;
}

/* A record was appended to a JSON file on disk, so the copy held in `cache`
   is now one item short. Dropping it makes the next read pick up the file. */
const refresh = (resource) => cache.delete(resource);

/* ----------------------------------------------------------------- reads -- */

export const api = {
  getEvents: () => collection('events'),
  getEvent:  async (id) => (await collection('events')).find(e => e.id === id) || null,

  getClubs: () => collection('clubs'),
  getClub:  async (id) => (await collection('clubs')).find(c => c.clubId === id) || null,

  // Organizers are a real collection (data/organizers.json). Club names are
  // joined in here so pages can render "<role> · <club>" without re-fetching
  // clubs. clubId may be null for an organizer not tied to a single club.
  async getOrganizers() {
    const [organizers, clubs] = await Promise.all([
      collection('organizers'), collection('clubs')
    ]);
    const nameById = Object.fromEntries(clubs.map(c => [c.clubId, c.name]));
    return organizers.map(o => ({
      id:         o.organizerId,
      organizerId:o.organizerId,
      name:       o.name,
      role:       o.role,
      email:      o.email,
      phone:      o.phone,
      isVerified: o.isVerified === true,
      clubId:     o.clubId,
      clubName:   o.clubId ? (nameById[o.clubId] || null) : null
    }));
  },

  async getOrganizer(id) {
    return (await this.getOrganizers()).find(o => o.organizerId === id) || null;
  },

  async submitContact(payload) {
    if (CONFIG.MODE === 'mock') {
      console.info('[mock] contact submission', payload);
      await new Promise(r => setTimeout(r, 400));
      return { ok: true, id: `msg_${Date.now()}` };
    }
    const res = await fetch(`${CONFIG.API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Could not send message');
    return res.json();
  },

  /* ---------------------------------------------------------------- auth -- */

  async login(payload) {
    if (await canWrite()) return post('/api/auth/login', payload);
    return offlineStore.login(payload, await request('organizers'));
  },

  /** Creates the organizer and appends them to data/organizers.json. */
  async register(payload) {
    if (await canWrite()) {
      const res = await post('/api/auth/register', payload);
      refresh('organizers');
      return res;
    }
    return offlineStore.register(payload, await request('organizers'));
  },

  /* ------------------------------------------------------------ creation -- */

  /** Appends a new event to data/events.json. Takes flat form values. */
  async createEvent(form) {
    if (await canWrite()) {
      const res = await post('/api/events', form);
      refresh('events');
      return res;
    }
    // Offline: the image stays in the browser as a data URL, carried
    // separately from the plain form fields that buildEvent() knows about.
    return offlineStore.createEvent(buildEvent(form), form.image, await request('events'));
  },

  /** Appends a new club to data/clubs.json. Takes flat form values. */
  async createClub(form) {
    if (await canWrite()) {
      const res = await post('/api/clubs', form);
      refresh('clubs');
      return res;
    }
    return offlineStore.createClub(buildClub(form), form.image, await request('clubs'));
  }
};
