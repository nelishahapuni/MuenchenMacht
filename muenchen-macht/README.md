# Muenchen Macht

Events, clubs and organizers in Munich, in one place.

## Running it

```bash
node server.js          # http://localhost:3000
PORT=8080 node server.js
```

`server.js` has no dependencies. It serves `/public` as the web root **and**
answers the small write API the organizer flow needs.

## The organizer flow

An organizer or volunteer can add their own event or club to the site:

| Step | Page | What happens |
|------|------|--------------|
| 1 | `/login.html` · `/register.html` | Log in, or register with name, email and password. A new organizer is appended to `public/data/organizers.json`. |
| 2 | `/create.html` | Choose: a new event, or a new club. |
| 3 | `/create-event.html` | Form matching the `events.json` record shape. |
| 3 | `/create-club.html` | Form matching the `clubs.json` record shape, with a repeatable block per weekly session. |
| 4 | `/submitted.html` | Confirmation, with a link to the new listing on the Events or Clubs page. |

The "Log in" button in the header starts the flow. Once signed in it becomes
the organizer's name, with a log-out control; `/create*.html` and
`/submitted.html` redirect signed-out visitors to the login page and resume
where they left off afterwards.

A submitted event or club is appended to `public/data/events.json` or
`public/data/clubs.json` and appears immediately in the lists and on the
Events and Clubs pages, with the same fields, filters and ids as the records
shipped with the site.

### Demo accounts

On first start the server gives every organizer already in `organizers.json` a
shared demo password, so the login page can be tried before registering:

```
email:    any address in public/data/organizers.json  (e.g. eishockey@example.org)
password: matcha2026
```

Change `DEMO_PASSWORD` at the top of `server.js`, or delete
`data-private/credentials.json` to re-seed.

### Where passwords live

Not in `public/data`, which is served to the browser. Credentials are hashed
with scrypt and a per-user salt and written to `data-private/credentials.json`,
one level above the web root and git-ignored. `organizers.json` holds the
profile only.

### Without the server

`/public` is also publishable to a static host (see `netlify.toml` /
`vercel.json`), where nothing can write files. The front end checks
`/api/health` on load; when no write API answers, submissions are saved in the
browser via `localStorage` and layered on top of the shipped JSON, so the flow
still completes. The forms and the confirmation page say which mode is in
effect. This is a demo fallback, not a backend.

## Layout

```
public/
  index.html  events.html  clubs.html  about-us.html  contact.html
  login.html  register.html  create.html
  create-event.html  create-club.html  submitted.html
  data/        events.json  clubs.json  organizers.json
  assets/
    css/main.css
    fonts/       Gaegu (titles) · Poppins (body) · Aston Script (banner)
    img/         placeholder1-6.svg are the stand-ins offered by the forms
    js/
      config.js          mock/api switch
      api.js             the only module that fetches; reads, writes, fallback
      offline-store.js   browser-only stand-in for the write API
      shape.js           flat form values -> events.json / clubs.json records
      session.js         who is signed in; guards the organizer pages
      labels.js          taxonomy labels and the form option lists
      form-ui.js         option lists, pill groups, image picker
      layout.js          shared header and footer
      auth.js  create.js  create-event.js  create-club.js  submitted.js
      events.js  clubs.js  home.js  about.js  contact.js
      utils.js  validate.js
```

## Fonts

Gaegu for titles, Poppins for everything else. Both are self-hosted in
`assets/fonts`; the tokens are `--font-title` and `--font` in `main.css`.

## Images

New events and clubs can use the shipped placeholders
(`assets/img/placeholder1.svg` … `placeholder6.svg`) or an image address the
organizer pastes in. Replace a placeholder file with real artwork of the same
name and every listing using it updates.
