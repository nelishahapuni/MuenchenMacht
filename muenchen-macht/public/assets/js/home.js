import { api } from './api.js';
import { el, eventCard, clubCard, showError } from './utils.js';

/**
 * Turns a flex track into a seamless, infinitely looping horizontal scroller.
 * The original cards are cloned once; when the track has travelled the width of
 * the original set it snaps back by exactly that amount, so the loop is invisible.
 */
function initInfiniteCarousel(track, pxPerSecond = 45) {
  if (!track || !track.children.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // Duplicate the set so there is always content filling the gap on the right.
  [...track.children].forEach(node => {
    const copy = node.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.appendChild(copy);
  });

  let setWidth = 0;
  const measure = () => { setWidth = track.scrollWidth / 2; };
  measure();
  window.addEventListener('resize', measure);
  // Images change the track width once they load.
  track.querySelectorAll('img').forEach(img => {
    if (!img.complete) img.addEventListener('load', measure, { once: true });
  });

  let offset = 0;
  let last = performance.now();

  function frame(now) {
    const dt = Math.min((now - last) / 1000, 0.1); // clamp after tab switches
    last = now;
    offset -= pxPerSecond * dt;
    if (setWidth && -offset >= setWidth) offset += setWidth;
    track.style.transform = `translateX(${offset}px)`;
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

async function init() {
  const upcoming = el('#upcoming');
  try {
    const [events, clubs] = await Promise.all([api.getEvents(), api.getClubs()]);
    const clubName = id => (clubs.find(c => c.clubId === id) || {}).name || '';

    upcoming.innerHTML = [...events]
      .sort((a, b) => new Date(a.startsAt) - new Date(b.startsAt))
      .map(ev => eventCard(ev, clubName(ev.clubId))).join('');

    initInfiniteCarousel(upcoming);

    el('#popular-clubs').innerHTML = [...clubs]
      .sort((a, b) => (b.schedules?.length || 0) - (a.schedules?.length || 0))
      .slice(0, 3)
      .map(clubCard).join('');
  } catch (err) {
    showError(upcoming, err);
  }
}
init();
