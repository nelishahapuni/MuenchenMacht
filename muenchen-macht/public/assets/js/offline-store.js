// Browser-only stand-in for the write API in server.js.
//
// Why this exists: the organizer flow has to persist records, and `node
// server.js` does that properly by appending to public/data/*.json. But the
// same /public folder is also publishable to a static host (see netlify.toml /
// vercel.json), where nothing can write files. Rather than letting the flow
// dead-end there, api.js falls back to this module: new organizers, events and
// clubs are kept in localStorage and layered on top of the shipped JSON, so
// they still show up in the lists and on the pages.
//
// This is a demo fallback, not a backend. Records live in one browser only,
// and the password hashing below is not a substitute for a server.
const KEY = 'muenchenmacht.store';

const blank = () => ({ organizers: [], events: [], clubs: [], credentials: {} });

function read() {
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    return blank();
  }
}

function write(store) {
  try {
    localStorage.setItem(KEY, JSON.stringify(store));
  } catch (err) {
    throw new Error('This browser is blocking local storage, so the record could not be saved.');
  }
  return store;
}

/** Everything added in this browser, for api.js to merge into its reads. */
export const overlay = () => {
  const { organizers, events, clubs } = read();
  return { organizers, events, clubs };
};

const email = (v) => String(v || '').trim().toLowerCase();

/* SHA-256 where it is available (it is, on localhost and https). The plain
   fallback keeps the demo working on file:// where crypto.subtle is absent. */
async function hash(password, salt) {
  const input = `${salt}:${password}`;
  if (globalThis.crypto?.subtle) {
    const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(input));
    return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, '0')).join('');
  }
  let h = 0;
  for (const ch of input) h = (Math.imul(31, h) + ch.charCodeAt(0)) | 0;
  return `weak-${(h >>> 0).toString(16)}`;
}

const randomSalt = () => globalThis.crypto?.randomUUID
  ? crypto.randomUUID()
  : `s${Date.now()}${Math.random().toString(16).slice(2)}`;

/* Next id in a sequence like evt_01 / club-001 / usr-001, counting the shipped
   records too so an overlay id can never collide with one in the JSON file. */
function nextId(existing, key, prefix, pad) {
  const used = existing
    .map(i => Number(String(i?.[key] || '').replace(prefix, '')))
    .filter(n => Number.isFinite(n));
  const n = (used.length ? Math.max(...used) : 0) + 1;
  return `${prefix}${String(n).padStart(pad, '0')}`;
}

export const offlineStore = {
  async register(payload, shipped = []) {
    const store = read();
    const addr = email(payload.email);
    const taken = store.credentials[addr]
      || store.organizers.some(o => email(o.email) === addr)
      || shipped.some(o => email(o.email) === addr);
    if (taken) throw new Error('That email is already registered. Try logging in instead.');

    const organizer = {
      organizerId: nextId([...shipped, ...store.organizers], 'organizerId', 'usr-', 3),
      clubId: payload.clubId || null,
      name: String(payload.name || '').trim(),
      email: addr,
      role: payload.role || 'initiative_host',
      isVerified: false,
      phone: payload.phone || null
    };

    const salt = randomSalt();
    store.organizers.push(organizer);
    store.credentials[addr] = {
      organizerId: organizer.organizerId,
      salt,
      hash: await hash(payload.password, salt)
    };
    write(store);
    return { ok: true, user: publicUser(organizer) };
  },

  async login(payload, shipped = []) {
    const store = read();
    const addr = email(payload.email);
    const record = store.credentials[addr];

    /* Only accounts registered in this browser can sign in offline - the
       shipped organizers' credentials live on the server, out of reach here. */
    if (!record || record.hash !== await hash(payload.password, record.salt)) {
      throw new Error('Incorrect email or password.');
    }
    const organizer = [...store.organizers, ...shipped]
      .find(o => o.organizerId === record.organizerId || email(o.email) === addr);
    if (!organizer) throw new Error('Incorrect email or password.');
    return { ok: true, user: publicUser(organizer) };
  },

  createEvent(event, images = [], shipped = []) {
    const store = read();
    const id = nextId([...shipped, ...store.events], 'id', 'evt_', 2);
    const item = { ...event, id, ...imageFields(images) };
    store.events.push(item);
    write(store);
    return { ok: true, item };
  },

  createClub(club, images = [], shipped = []) {
    const store = read();
    const clubId = nextId([...shipped, ...store.clubs], 'clubId', 'club-', 3);
    const item = {
      ...club,
      clubId,
      schedules: (club.schedules || []).map((s, i) => ({
        ...s,
        id: `slot-${clubId.replace('club-', '')}${String(i + 1).padStart(2, '0')}`
      })),
      ...imageFields(images)
    };
    store.clubs.push(item);
    write(store);
    return { ok: true, item };
  },

  /** Wipes everything added in this browser. Handy while testing the flow. */
  reset() {
    try { localStorage.removeItem(KEY); } catch {}
  }
};

/**
 * The image fields for a record, built from the uploaded data URLs. With no
 * server to write files, the data URLs are the storage - they render straight
 * from an <img src>. `image` is kept as the first one so the existing cards
 * work unchanged; `images` carries the full set, named image-1, image-2, …
 * to mirror what the server writes to disk.
 */
function imageFields(images = []) {
  const list = (images || []).filter(Boolean);
  if (!list.length) throw new Error('Upload at least one image.');
  return {
    image: list[0],
    images: list.map((src, i) => ({ name: `image-${i + 1}`, src }))
  };
}

const publicUser = (o) => ({
  organizerId: o.organizerId,
  name: o.name,
  email: o.email,
  role: o.role,
  clubId: o.clubId || null,
  isVerified: o.isVerified === true
});
