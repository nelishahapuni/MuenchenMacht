# Campus Hub

A static multi-page site (home, about-us, events, clubs, contact, login/register) that runs
locally exactly as it would online, populated from local assets and mock JSON.

## Run it

```bash
node server.js          # http://localhost:3000
# or
npm run dev
# or, with no Node at all:
python3 -m http.server 3000 --directory public
```

Open <http://localhost:3000> and click through the nav. Do **not** open the `.html` files
with `file://` — ES modules and `fetch()` need an HTTP origin.

## Structure

```
campus-hub/
├── public/                  # the whole deployable site — this folder IS the web root
│   ├── index.html           # home
│   ├── about-us.html
│   ├── events.html
│   ├── clubs.html
│   ├── contact.html
│   ├── login.html
│   ├── register.html
│   ├── 404.html
│   ├── robots.txt
│   ├── assets/
│   │   ├── css/main.css     # tokens + layout + components, one stylesheet
│   │   ├── js/
│   │   │   ├── config.js    # MODE: 'mock' | 'api'  ← the deploy switch
│   │   │   ├── api.js       # the only module that knows where data comes from
│   │   │   ├── layout.js    # renders shared header/footer + active nav on every page
│   │   │   ├── utils.js     # formatting + card templates
│   │   │   ├── validate.js  # shared form validation
│   │   │   ├── home.js  about.js  events.js  clubs.js  contact.js  auth.js
│   │   └── img/             # local SVG placeholders (logo, avatars, card art)
│   └── data/                # mock data, shaped like future API responses
│       ├── events.json
│       ├── clubs.json
│       └── organizers.json
├── server.js                # zero-dependency dev server (clean URLs + 404)
├── package.json
├── netlify.toml             # publish = public
├── vercel.json              # outputDirectory = public, cleanUrls
└── .gitignore
```

## Why it's shaped this way

**One web root.** Everything servable lives in `public/`. Deploying = publishing that folder.
Nothing in the repo root ever reaches production.

**Root-relative paths everywhere** (`/assets/...`, `/events.html`). Links work identically
from `/`, `/events.html` and `/events`, local or hosted — no `../../` to rewrite later.

**Header and footer live in `layout.js`, not in the HTML.** Each page carries only
`<div data-layout="header">`. Adding a nav item is a one-line change in one file instead of
an edit to seven documents. If you later move to a framework or a static-site generator,
this file is the thing you replace with a layout template.

**All data access goes through `api.js`.** Pages never call `fetch()` directly. Today
`getEvents()` reads `/data/events.json`; to go live, set `MODE: 'api'` and `API_BASE` in
`config.js` and the same function hits `GET /api/events`. The mock JSON is deliberately
shaped like a REST response (arrays of records with stable `id`s and foreign keys such as
`clubId` / `organizerId`), so the swap doesn't touch any page code.

**Writes are stubbed, not faked away.** `submitContact`, `login` and `register` already have
the real `POST` branch written next to the mock one.

**No build step.** No bundler, no framework, no `node_modules`. The dev server only mimics
what a static host does, so there is no "works locally, breaks deployed" gap.

## Deploying

| Host | What to do |
|---|---|
| Netlify | Connect the repo — `netlify.toml` already sets `publish = "public"`. Or drag `public/` into the dashboard. |
| Vercel | Connect the repo — `vercel.json` sets the output dir and clean URLs. |
| GitHub Pages | Push `public/` as the Pages source (or move its contents to `docs/`). |
| nginx / Apache | `root /path/to/public;` plus `try_files $uri $uri.html $uri/ /404.html;` |

When a backend exists, point `API_BASE` at it and set `MODE: 'api'`. Keep the mock files —
they stay useful for offline work and tests.

## Adding a page

1. Copy an existing page, change `<title>` and the `<main>` content.
2. Add it to the `NAV` array in `assets/js/layout.js`.
3. If it needs data, add a method to `api.js` — not a `fetch()` in the page.
