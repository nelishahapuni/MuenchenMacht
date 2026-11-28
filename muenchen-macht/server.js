#!/usr/bin/env node
/**
 * Zero-dependency server for local development.
 *   node server.js            -> http://localhost:3000
 *   PORT=8080 node server.js
 *
 * Two jobs:
 *
 * 1. STATIC  — serves /public as the web root, mirroring what a static host
 *    (Netlify, Vercel, GitHub Pages, nginx) does: clean URLs (/events ->
 *    /events.html) and a 404.html fallback.
 *
 * 2. WRITE API — the organizer flow (register, log in, create an event or a
 *    club) needs to *persist* records, so this file also answers a small set
 *    of POST endpoints that append to public/data/*.json:
 *
 *      POST /api/auth/register  -> appends to data/organizers.json
 *      POST /api/auth/login     -> verifies a stored credential
 *      POST /api/events         -> appends to data/events.json
 *      POST /api/clubs          -> appends to data/clubs.json
 *      GET  /api/health         -> { ok: true, writable: true }
 *
 * Passwords are NEVER written into public/data — that folder is served to the
 * browser. They live in ./data-private/credentials.json, one level above the
 * web root, hashed with scrypt and a per-user random salt.
 *
 * On a static host the POST endpoints simply do not exist; the front end
 * notices (via /api/health) and falls back to a browser-local overlay so the
 * flow still demos end to end. See public/assets/js/api.js.
 */
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const ROOT = path.join(__dirname, 'public');
const DATA = path.join(ROOT, 'data');
const PRIVATE = path.join(__dirname, 'data-private');
const CREDENTIALS = path.join(PRIVATE, 'credentials.json');
const PORT = Number(process.env.PORT) || 3000;

/* Password every pre-existing organizer in organizers.json is seeded with, so
   the login page can be tried without registering first. Local demo only. */
const DEMO_PASSWORD = 'matcha2026';

const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.webp': 'image/webp', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.txt': 'text/plain; charset=utf-8', '.webmanifest': 'application/manifest+json'
};

/* ------------------------------------------------------------------ files -- */

const readJson = (file, fallback) => {
  try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch { return fallback; }
};

/* Write via temp file + rename so a crash mid-write cannot leave a half-written
   JSON file behind (the next read would throw and the whole site would break). */
function writeJson(file, value) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2) + '\n', 'utf8');
  fs.renameSync(tmp, file);
}

/* Requests are serialised through one promise chain: read-modify-write on a
   JSON file is not atomic, and two submissions landing together could
   otherwise drop one of them. */
let queue = Promise.resolve();
const serialise = (fn) => (queue = queue.then(fn, fn));

/* ------------------------------------------------------------- passwords -- */

const hashPassword = (password, salt = crypto.randomBytes(16).toString('hex')) =>
  ({ salt, hash: crypto.scryptSync(password, salt, 64).toString('hex') });

function passwordMatches(password, record) {
  if (!record?.salt || !record?.hash) return false;
  const candidate = Buffer.from(hashPassword(password, record.salt).hash, 'hex');
  const stored = Buffer.from(record.hash, 'hex');
  return candidate.length === stored.length && crypto.timingSafeEqual(candidate, stored);
}

const normaliseEmail = (email) => String(email || '').trim().toLowerCase();

/* Give every organizer already in organizers.json a usable demo credential the
   first time the server starts, then leave the file alone. */
function seedCredentials() {
  if (fs.existsSync(CREDENTIALS)) return;
  const organizers = readJson(path.join(DATA, 'organizers.json'), []);
  const store = {};
  for (const o of organizers) {
    if (!o.email) continue;
    store[normaliseEmail(o.email)] = {
      organizerId: o.organizerId,
      ...hashPassword(DEMO_PASSWORD)
    };
  }
  writeJson(CREDENTIALS, store);
  console.log(`Seeded ${Object.keys(store).length} demo credentials (password: ${DEMO_PASSWORD})`);
}

/* ------------------------------------------------------------ validation -- */

const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim());
const str = (v) => String(v ?? '').trim();

/* Keeps a submitted string inside sane bounds before it is written to disk. */
const clamp = (v, max) => str(v).slice(0, max);

const asList = (v, max = 12) => (Array.isArray(v) ? v : str(v).split(','))
  .map(s => str(s)).filter(Boolean).slice(0, max);

/* Next id in a sequence like evt_01 / club-001 / usr-001, preserving padding. */
function nextId(items, key, prefix, pad) {
  const used = items
    .map(i => Number(String(i?.[key] || '').replace(prefix, '')))
    .filter(n => Number.isFinite(n));
  const n = (used.length ? Math.max(...used) : 0) + 1;
  return `${prefix}${String(n).padStart(pad, '0')}`;
}

/* ---------------------------------------------------------------- images -- */

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;   // 4 MB per image
const MAX_IMAGES = 8;

/* Decodes the data URLs the form sends into raw image buffers, rejecting
   anything that is not a reasonably sized image. */
function parseImages(input) {
  const arr = Array.isArray(input) ? input : [];
  const out = [];
  for (const entry of arr.slice(0, MAX_IMAGES)) {
    const m = /^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/s.exec(String(entry || ''));
    if (!m) throw new Error('Each image must be an uploaded image file.');
    const buffer = Buffer.from(m[2], 'base64');
    if (!buffer.length) throw new Error('One of the images was empty.');
    if (buffer.length > MAX_IMAGE_BYTES) throw new Error('An image is larger than 4 MB.');
    out.push(buffer);
  }
  return out;
}

/* Writes the images for one record to public/assets/img/<id>/image-<n>, named
   by position (image-1, image-2, …), and returns the references for the JSON.
   The files are intentionally extensionless to match that path; the static
   handler sniffs their type on the way out so they still render. */
function saveImages(id, buffers) {
  const safeId = String(id).replace(/[^a-zA-Z0-9_-]/g, '');
  const dir = path.join(ROOT, 'assets', 'img', safeId);
  fs.mkdirSync(dir, { recursive: true });
  return buffers.map((buf, i) => {
    const name = `image-${i + 1}`;
    fs.writeFileSync(path.join(dir, name), buf);
    return { name, src: `/assets/img/${safeId}/${name}` };
  });
}

/* Content type of an extensionless image file, from its first bytes. */
function sniffImageType(buf) {
  if (buf.length >= 4 && buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return 'image/png';
  if (buf.length >= 3 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return 'image/jpeg';
  if (buf.length >= 6) { const sig = buf.toString('ascii', 0, 6); if (sig === 'GIF87a' || sig === 'GIF89a') return 'image/gif'; }
  if (buf.length >= 12 && buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') return 'image/webp';
  const head = buf.toString('utf8', 0, Math.min(buf.length, 256)).trimStart();
  if (head.startsWith('<?xml') || head.startsWith('<svg')) return 'image/svg+xml';
  return null;
}

/* ----------------------------------------------------------------- HTTP ---- */

function send(res, code, payload) {
  const body = Buffer.from(JSON.stringify(payload));
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Content-Length': body.length,
    'Cache-Control': 'no-store'
  });
  res.end(body);
}

function readBody(req, limit = 512 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', (c) => {
      size += c.length;
      if (size > limit) { reject(new Error('Payload too large')); req.destroy(); return; }
      chunks.push(c);
    });
    req.on('end', () => {
      if (!chunks.length) return resolve({});
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8'))); }
      catch { reject(new Error('Body is not valid JSON')); }
    });
    req.on('error', reject);
  });
}

/* ------------------------------------------------------------- endpoints -- */

/* POST /api/auth/register — new organizer -> data/organizers.json */
function register(body) {
  const name = clamp(body.name, 120);
  const email = normaliseEmail(body.email);
  const password = str(body.password);

  if (name.length < 2) return { code: 400, payload: { error: 'Please enter your name.' } };
  if (!isEmail(email)) return { code: 400, payload: { error: 'Enter a valid email address.' } };
  if (password.length < 6) return { code: 400, payload: { error: 'Password must be at least 6 characters.' } };

  const organizers = readJson(path.join(DATA, 'organizers.json'), []);
  const credentials = readJson(CREDENTIALS, {});

  if (credentials[email] || organizers.some(o => normaliseEmail(o.email) === email)) {
    return { code: 409, payload: { error: 'That email is already registered. Try logging in instead.' } };
  }

  const organizer = {
    organizerId: nextId(organizers, 'organizerId', 'usr-', 3),
    clubId: str(body.clubId) || null,
    name,
    email,
    role: ['coach', 'volunteer_lead', 'club_admin', 'initiative_host'].includes(str(body.role))
      ? str(body.role) : 'initiative_host',
    isVerified: false,          // a new sign-up is unverified until a human checks it
    phone: clamp(body.phone, 40) || null
  };

  organizers.push(organizer);
  writeJson(path.join(DATA, 'organizers.json'), organizers);

  credentials[email] = { organizerId: organizer.organizerId, ...hashPassword(password) };
  writeJson(CREDENTIALS, credentials);

  return { code: 201, payload: { ok: true, user: publicUser(organizer) } };
}

/* POST /api/auth/login */
function login(body) {
  const email = normaliseEmail(body.email);
  const password = str(body.password);
  const credentials = readJson(CREDENTIALS, {});
  const record = credentials[email];

  /* Same message whether the email is unknown or the password is wrong, so the
     response cannot be used to enumerate registered addresses. */
  const rejected = { code: 401, payload: { error: 'Incorrect email or password.' } };
  if (!record || !passwordMatches(password, record)) return rejected;

  const organizers = readJson(path.join(DATA, 'organizers.json'), []);
  const organizer = organizers.find(o => o.organizerId === record.organizerId)
    || organizers.find(o => normaliseEmail(o.email) === email);
  if (!organizer) return rejected;

  return { code: 200, payload: { ok: true, user: publicUser(organizer) } };
}

const publicUser = (o) => ({
  organizerId: o.organizerId,
  name: o.name,
  email: o.email,
  role: o.role,
  clubId: o.clubId || null,
  isVerified: o.isVerified === true
});

/* POST /api/events — new event -> data/events.json, matching the existing shape */
function createEvent(body) {
  const title = clamp(body.title, 140);
  const summary = clamp(body.summary, 400);
  const venue = clamp(body.venue, 140);
  const startsAt = clamp(body.startsAt, 25);
  const endsAt = clamp(body.endsAt, 25);
  const price = Number(body.price);
  const seatsLeft = Number(body.seatsLeft);

  if (title.length < 3) return { code: 400, payload: { error: 'Give the event a title.' } };
  if (!summary) return { code: 400, payload: { error: 'Add a short summary.' } };
  if (!venue) return { code: 400, payload: { error: 'Add a venue.' } };
  if (Number.isNaN(Date.parse(startsAt))) return { code: 400, payload: { error: 'Add a valid start date and time.' } };
  if (Number.isNaN(Date.parse(endsAt))) return { code: 400, payload: { error: 'Add a valid end date and time.' } };
  if (Date.parse(endsAt) <= Date.parse(startsAt)) return { code: 400, payload: { error: 'The event must end after it starts.' } };
  if (!Number.isFinite(price) || price < 0) return { code: 400, payload: { error: 'Price must be 0 or more.' } };
  if (!Number.isFinite(seatsLeft) || seatsLeft < 0) return { code: 400, payload: { error: 'Seats must be 0 or more.' } };

  let imageBuffers;
  try { imageBuffers = parseImages(body.images); }
  catch (err) { return { code: 400, payload: { error: err.message } }; }
  if (!imageBuffers.length) return { code: 400, payload: { error: 'Upload at least one image.' } };

  const events = readJson(path.join(DATA, 'events.json'), []);
  const event = {
    id: nextId(events, 'id', 'evt_', 2),
    title,
    clubId: str(body.clubId) || null,
    category: clamp(body.category, 40) || 'Community',
    startsAt,
    endsAt,
    venue,
    price: Math.round(price * 100) / 100,
    currency: clamp(body.currency, 3).toUpperCase() || 'EUR',
    seatsLeft: Math.round(seatsLeft),
    summary,
    tags: asList(body.tags, 8).map(t => clamp(t, 30))
  };

  // Store under assets/img/<event-id>/image-<n>; keep `image` as the first so
  // the existing event card renders, and `images` for the full set.
  const saved = saveImages(event.id, imageBuffers);
  event.image = saved[0].src;
  event.images = saved;

  events.push(event);
  writeJson(path.join(DATA, 'events.json'), events);
  return { code: 201, payload: { ok: true, item: event } };
}

/* POST /api/clubs — new club -> data/clubs.json, matching the existing shape */
function createClub(body) {
  const name = clamp(body.name, 140);
  const shortDescription = clamp(body.shortDescription, 300);
  const fullDescription = clamp(body.fullDescription, 1500);

  if (name.length < 3) return { code: 400, payload: { error: 'Give the club a name.' } };
  if (!shortDescription) return { code: 400, payload: { error: 'Add a one-line description.' } };
  if (!fullDescription) return { code: 400, payload: { error: 'Add a longer description.' } };

  let imageBuffers;
  try { imageBuffers = parseImages(body.images); }
  catch (err) { return { code: 400, payload: { error: err.message } }; }
  if (!imageBuffers.length) return { code: 400, payload: { error: 'Upload at least one image.' } };

  const clubs = readJson(path.join(DATA, 'clubs.json'), []);
  const clubId = nextId(clubs, 'clubId', 'club-', 3);

  const schedules = (Array.isArray(body.schedules) ? body.schedules : [])
    .slice(0, 6)
    .map((s, i) => ({
      id: `slot-${clubId.replace('club-', '')}${String(i + 1).padStart(2, '0')}`,
      groupName: clamp(s.groupName, 120) || 'Open session',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
        .includes(str(s.dayOfWeek)) ? str(s.dayOfWeek) : 'Saturday',
      startTime: clamp(s.startTime, 5) || '18:00',
      endTime: clamp(s.endTime, 5) || '20:00',
      ageGroup: clamp(s.ageGroup, 30) || 'adults',
      gender: clamp(s.gender, 30) || 'all-genders',
      skillLevel: clamp(s.skillLevel, 30) || 'beginner',
      season: {
        type: clamp(s.seasonType, 30) || 'year_round',
        isActiveNow: s.isActiveNow !== false
      },
      whatToBring: asList(s.whatToBring, 10).map(v => clamp(v, 60)),
      description: clamp(s.description, 500) || `Session for ${clamp(s.groupName, 120) || 'everyone'}.`,
      location: {
        name: clamp(s.locationName, 140) || 'To be announced',
        address: clamp(s.address, 200) || 'München',
        district: clamp(s.district, 80) || 'München',
        lat: Number.isFinite(Number(s.lat)) ? Number(s.lat) : 48.1374,
        lng: Number.isFinite(Number(s.lng)) ? Number(s.lng) : 11.5755,
        transit: {
          stop: clamp(s.transitStop, 80) || 'Nearest stop',
          line: clamp(s.transitLine, 60) || 'MVV',
          walkMinutes: Number.isFinite(Number(s.walkMinutes)) ? Math.max(0, Math.round(Number(s.walkMinutes))) : 5
        }
      }
    }));

  const club = {
    clubId,
    name,
    shortDescription,
    fullDescription,
    category: ['sports_club', 'social_volunteering', 'civic_emergency', 'neighborhood_culture', 'youth_family']
      .includes(str(body.category)) ? str(body.category) : 'neighborhood_culture',
    languages: asList(body.languages, 6).map(v => clamp(v, 5).toLowerCase()).length
      ? asList(body.languages, 6).map(v => clamp(v, 5).toLowerCase()) : ['de'],
    tags: {
      level: asList(body.level, 6).map(v => clamp(v, 40)),
      audience: asList(body.audience, 8).map(v => clamp(v, 40)),
      discipline: asList(body.discipline, 6).map(v => clamp(v, 40)),
      vibe: asList(body.vibe, 6).map(v => clamp(v, 40))
    },
    trial: {
      freeTrial: body.freeTrial === true || str(body.freeTrial) === 'on',
      trialDetails: clamp(body.trialDetails, 400),
      howToJoin: clamp(body.howToJoin, 600),
      contact: {
        role: clamp(body.contactRole, 80),
        name: clamp(body.contactName, 120),
        email: isEmail(body.contactEmail) ? normaliseEmail(body.contactEmail) : '',
        phone: clamp(body.contactPhone, 40)
      }
    },
    membership: {
      feeMonthly: clamp(body.feeMonthly, 120) || 'see website',
      equipmentProvided: clamp(body.equipmentProvided, 400),
      registrationUrl: clamp(body.registrationUrl, 300)
    },
    schedules,
    websiteUrl: clamp(body.websiteUrl, 300)
  };

  // Store under assets/img/<club-id>/image-<n>; keep `image` as the first so a
  // card renderer has a single source, and `images` for the full set.
  const saved = saveImages(clubId, imageBuffers);
  club.image = saved[0].src;
  club.images = saved;

  clubs.push(club);
  writeJson(path.join(DATA, 'clubs.json'), clubs);
  return { code: 201, payload: { ok: true, item: club } };
}

const ROUTES = {
  '/api/auth/register': register,
  '/api/auth/login': login,
  '/api/events': createEvent,
  '/api/clubs': createClub
};

/* --------------------------------------------------------------- static --- */

function resolve(urlPath) {
  const clean = decodeURIComponent(urlPath.split('?')[0].split('#')[0]);
  const safe = path.normalize(path.join(ROOT, clean));
  if (!safe.startsWith(ROOT)) return null;                  // directory traversal guard

  const candidates = clean.endsWith('/')
    ? [path.join(safe, 'index.html')]
    : [safe, safe + '.html', path.join(safe, 'index.html')];

  for (const c of candidates) {
    try { if (fs.statSync(c).isFile()) return c; } catch {}
  }
  return null;
}

/* ---------------------------------------------------------------- server --- */

seedCredentials();

http.createServer(async (req, res) => {
  const pathname = req.url.split('?')[0].replace(/\/+$/, '') || '/';

  if (pathname === '/api/health') {
    send(res, 200, { ok: true, writable: true });
    console.log(`200  ${req.method} ${req.url}`);
    return;
  }

  if (pathname.startsWith('/api/')) {
    const handler = ROUTES[pathname];
    if (!handler) { send(res, 404, { error: 'Unknown endpoint' }); return; }
    if (req.method !== 'POST') {
      res.writeHead(405, { Allow: 'POST' }); res.end('Method Not Allowed'); return;
    }
    try {
      // Event and club submissions carry uploaded images as data URLs, so they
      // need a far larger ceiling than the other JSON endpoints.
      const limit = (pathname === '/api/events' || pathname === '/api/clubs')
        ? 24 * 1024 * 1024 : 512 * 1024;
      const body = await readBody(req, limit);
      const { code, payload } = await serialise(() => handler(body));
      send(res, code, payload);
      console.log(`${code}  POST ${pathname}${payload.error ? ` — ${payload.error}` : ''}`);
    } catch (err) {
      send(res, 400, { error: err.message || 'Bad request' });
      console.log(`400  POST ${pathname} — ${err.message}`);
    }
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD, POST' }); res.end('Method Not Allowed');
    return;
  }

  const file = resolve(req.url === '/' ? '/index.html' : req.url);
  const target = file || path.join(ROOT, '404.html');
  const body = fs.readFileSync(target);

  // Known extension wins; an uploaded image is stored without one, so fall back
  // to sniffing its first bytes rather than serving it as a download.
  const byExt = TYPES[path.extname(target).toLowerCase()];
  const contentType = byExt || sniffImageType(body) || 'application/octet-stream';

  res.writeHead(file ? 200 : 404, {
    'Content-Type': contentType,
    'Content-Length': body.length,
    'Cache-Control': 'no-cache'
  });
  res.end(req.method === 'HEAD' ? undefined : body);
  console.log(`${file ? 200 : 404}  ${req.method} ${req.url}`);
}).listen(PORT, () => {
  console.log(`Muenchen Macht Hub running at http://localhost:${PORT}`);
  console.log(`Write API enabled — organizers, events and clubs are saved to public/data/*.json`);
});
