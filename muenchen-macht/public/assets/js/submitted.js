// Confirmation page. The form that just succeeded hands the new record over in
// sessionStorage (ids and titles only) so this page can summarise it and link
// straight to where it now appears.
import { el, escapeHtml, formatDate, formatTime } from './utils.js';
import { requireUser } from './session.js';
import { CATEGORY, label } from './labels.js';
import { recall } from './last-submission.js';

const row = (term, value) => value
  ? `<div><dt>${escapeHtml(term)}</dt><dd>${escapeHtml(value)}</dd></div>`
  : '';

function eventSummary(item) {
  return [
    row('Event', item.title),
    row('Category', item.category),
    row('When', `${formatDate(item.startsAt)} · ${formatTime(item.startsAt)}`),
    row('Venue', item.venue),
    row('Price', item.price === 0 ? 'Free' : `${item.price} ${item.currency}`),
    row('Places', String(item.seatsLeft)),
    row('Images', String((item.images || []).length)),
    row('Reference', item.id)
  ].join('');
}

function clubSummary(item) {
  const sessions = (item.schedules || []).length;
  return [
    row('Club', item.name),
    row('Category', label(CATEGORY, item.category)),
    row('Sessions', sessions ? `${sessions} per week` : ''),
    row('Districts', [...new Set((item.schedules || []).map(s => s.location?.district).filter(Boolean))].join(', ')),
    row('Fee', item.membership?.feeMonthly),
    row('Images', String((item.images || []).length)),
    row('Reference', item.clubId)
  ].join('');
}

function render() {
  const data = recall();
  const box = el('#confirm');

  if (!data) {
    box.innerHTML = `
      <div class="confirm__mark" aria-hidden="true">·</div>
      <h1>Nothing to confirm</h1>
      <p class="lead" style="margin-inline:auto">This page summarises a submission
        right after you make one. Start from the choice page.</p>
      <div class="confirm__actions">
        <a class="btn" href="/create.html">Add an event or club</a>
        <a class="btn btn-ghost" href="/index.html">Back to home</a>
      </div>`;
    return;
  }

  const isEvent = data.kind === 'event';
  const item = data.item || {};
  const listPage = isEvent ? '/events.html' : '/clubs.html';
  const deepLink = isEvent
    ? `/events.html?q=${encodeURIComponent(item.title || '')}`
    : `/clubs.html#${encodeURIComponent(item.clubId || '')}`;

  box.innerHTML = `
    <div class="confirm__mark" aria-hidden="true">✓</div>
    <p class="step-label">Submitted</p>
    <h1>${isEvent ? 'Your event is live' : 'Your club is live'}</h1>
    <p class="lead" style="margin-inline:auto">
      ${escapeHtml(item.title || item.name || 'Your listing')} has been added to
      <code>${isEvent ? 'data/events.json' : 'data/clubs.json'}</code>
      and now appears on the ${isEvent ? 'Events' : 'Clubs'} page.
    </p>
    ${data.storage === 'browser'
      ? `<div class="notice notice-ok" style="text-align:left;margin-top:20px">
           No write server is running, so this listing is saved in this browser
           only. Run <code>node server.js</code> to have submissions written to
           the JSON data files.
         </div>`
      : ''}
    <dl class="summary-list">${isEvent ? eventSummary(item) : clubSummary(item)}</dl>
    <div class="confirm__actions">
      <a class="btn" href="${deepLink}">See it on the ${isEvent ? 'Events' : 'Clubs'} page</a>
      <a class="btn btn-ghost" href="/create.html">Add another</a>
      <a class="btn btn-ghost" href="${listPage}">Browse all</a>
    </div>`;
}

if (requireUser()) render();
