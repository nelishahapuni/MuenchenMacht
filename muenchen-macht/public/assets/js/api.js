// The ONLY module that knows where data comes from.
// Every page calls these functions, never fetch() directly.
import { CONFIG } from './config.js';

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

export const api = {
  getEvents: () => request('events'),
  getEvent:  async (id) => (await request('events')).find(e => e.id === id) || null,

  getClubs: () => request('clubs'),
  getClub:  async (id) => (await request('clubs')).find(c => c.clubId === id) || null,

  // Organizers are a real collection (data/organizers.json). Club names are
  // joined in here so pages can render "<role> · <club>" without re-fetching
  // clubs. clubId may be null for an organizer not tied to a single club.
  async getOrganizers() {
    const [organizers, clubs] = await Promise.all([
      request('organizers'), request('clubs')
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

  async login(payload) {
    if (CONFIG.MODE === 'mock') {
      await new Promise(r => setTimeout(r, 400));
      return { ok: true, user: { name: payload.email.split('@')[0], email: payload.email } };
    }
    const res = await fetch(`${CONFIG.API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Invalid email or password');
    return res.json();
  },

  async register(payload) {
    if (CONFIG.MODE === 'mock') {
      await new Promise(r => setTimeout(r, 400));
      return { ok: true, user: { name: payload.name, email: payload.email } };
    }
    const res = await fetch(`${CONFIG.API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) throw new Error('Could not create account');
    return res.json();
  }
};
