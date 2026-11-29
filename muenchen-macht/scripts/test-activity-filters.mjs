#!/usr/bin/env node
/**
 * Unit & regression tests for the upgraded desktop activity filter engine
 * (activity-taxonomy.js, activity-match.js) against the 30-club dataset.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT, 'public');
const JS_DIR = path.join(PUBLIC_DIR, 'assets', 'js');
const DATA_DIR = path.join(PUBLIC_DIR, 'data');

const moduleUrlCache = new Map();
function toEsmDataUrl(filePath) {
  const abs = path.resolve(filePath);
  if (moduleUrlCache.has(abs)) return moduleUrlCache.get(abs);
  let src = fs.readFileSync(abs, 'utf8');
  src = src.replace(/from\s+['"](\.[^'"]+)['"]/g, (_, rel) => {
    const depUrl = toEsmDataUrl(path.resolve(path.dirname(abs), rel));
    return `from '${depUrl}'`;
  });
  const url = `data:text/javascript;base64,${Buffer.from(src, 'utf8').toString('base64')}`;
  moduleUrlCache.set(abs, url);
  return url;
}

const taxonomyMod = await import(toEsmDataUrl(path.join(JS_DIR, 'activity-taxonomy.js')));
const matchMod = await import(toEsmDataUrl(path.join(JS_DIR, 'activity-match.js')));
const clubs = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'clubs.json'), 'utf8'));
const rows = matchMod.flatten(clubs);

const baseFilter = (overrides = {}) => ({
  age: '',
  types: new Set(),
  places: new Set(),
  slots: new Set(),
  available: '',
  price: '',
  trial: false,
  beginner: false,
  english: false,
  ...overrides
});

const runFilter = (overrides = {}) => rows.filter(r => matchMod.matches(r, baseFilter(overrides)));

let passed = 0;
function test(name, fn) {
  fn();
  passed++;
  console.log(`  ✓ ${name}`);
}

console.log('Running activity-filters engine tests against 30-club dataset...');

test('flattens all 31 clubs (68 schedules) and excludes inactive seasonal schedules (65 active)', () => {
  assert.equal(clubs.length, 31);
  assert.equal(rows.length, 68);
  const active = runFilter();
  assert.equal(active.length, 65);
  assert.ok(active.every(r => r.s.season?.isActiveNow !== false));
  // Seasonal summer gardening slots must be excluded
  for (const inactiveId of ['slot-011', 'slot-018', 'slot-019']) {
    assert.equal(active.some(r => r.s.id === inactiveId), false, `${inactiveId} should be excluded`);
  }
  // Winter gardening slot-020 remains active
  assert.equal(active.some(r => r.s.id === 'slot-020'), true);
});

test('all disciplines in 30-club dataset map cleanly into taxonomy without duplicate leaf keys', () => {
  const leafKeys = taxonomyMod.taxonomy.flatMap(([, subs]) => subs.flatMap(([, ds]) => ds));
  assert.equal(new Set(leafKeys).size, leafKeys.length, 'Taxonomy must not contain duplicate leaf keys across branches');
  const known = new Set(leafKeys);
  const dataDisciplines = [...new Set(rows.flatMap(r => r.disciplines))];
  for (const d of dataDisciplines) {
    assert.ok(known.has(d), `Dataset discipline "${d}" missing from taxonomy`);
    assert.ok(Boolean(taxonomyMod.labels[d]), `Dataset discipline "${d}" missing German label`);
  }
});

test('location normalization preserves Munich districts, keeps generic Giesing/Schwabing, and includes surrounding municipalities', () => {
  const byArea = new Map();
  for (const r of rows) {
    if (!byArea.has(r.area)) byArea.set(r.area, new Set());
    byArea.get(r.area).add(r.place);
  }
  assert.ok(byArea.has('München'));
  assert.ok(byArea.get('München').has('Pasing-Obermenzing'));
  assert.ok(byArea.get('München').has('Trudering-Riem'));
  assert.ok(byArea.get('München').has('Au-Haidhausen'));
  assert.ok(byArea.get('München').has('Neuhausen-Nymphenburg'));
  assert.ok(byArea.get('München').has('Giesing'));
  assert.ok(byArea.get('München').has('Schwabing'));

  assert.ok(byArea.get('Landkreis München')?.has('Garching bei München'));
  assert.ok(byArea.get('Landkreis München')?.has('Unterhaching'));
  assert.ok(byArea.get('Landkreis Dachau')?.has('Dachau'));
  assert.ok(byArea.get('Landkreis Freising')?.has('Freising'));
  assert.ok(byArea.get('Landkreis Erding')?.has('Erding'));

  const lkMuenchen = runFilter({
    places: new Set([
      JSON.stringify(['Landkreis München', 'Garching bei München']),
      JSON.stringify(['Landkreis München', 'Unterhaching'])
    ])
  });
  assert.ok(lkMuenchen.length > 0);
  assert.ok(lkMuenchen.every(r => r.area === 'Landkreis München'));
});

test('all filters apply to the SAME individual schedule (no cross-schedule leakage)', () => {
  // club-004 (TSV München-Giesing): slot-007 Monday kids, slot-008 Wednesday adults open, slot-009 Friday adults waitlist
  const monFull = new Set(Array.from({ length: 48 }, (_, i) => i)); // Monday 00:00-24:00
  const monAdultsGiesing = runFilter({
    age: 'adults',
    types: new Set(['football']),
    places: new Set([JSON.stringify(['München', 'Giesing'])]),
    slots: monFull
  });
  assert.equal(monAdultsGiesing.length, 0, 'Must not combine Monday kids slot-007 with adult slot-008');

  // Wednesday + football + waitlist must NOT match club-004 (Wednesday is open, Friday is waitlist)
  const wedFull = new Set(Array.from({ length: 48 }, (_, i) => 2 * 48 + i));
  const wedWaitlistGiesing = runFilter({
    types: new Set(['football']),
    places: new Set([JSON.stringify(['München', 'Giesing'])]),
    slots: wedFull,
    available: 'waitlist'
  });
  assert.equal(wedWaitlistGiesing.length, 0, 'Must not combine Wednesday slot-008 with waitlist slot-009');

  // club-001 (Eishockey Luchse): Wednesday open beginner (slot-001), Friday waitlist advanced (slot-002)
  const wedWaitlistHockey = runFilter({
    types: new Set(['ice-hockey']),
    slots: wedFull,
    available: 'waitlist'
  });
  assert.equal(wedWaitlistHockey.length, 0);

  const wedOpenBeginnerHockey = runFilter({
    types: new Set(['ice-hockey']),
    slots: wedFull,
    available: 'open',
    beginner: true
  });
  assert.equal(wedOpenBeginnerHockey.length, 1);
  assert.equal(wedOpenBeginnerHockey[0].s.id, 'slot-001');
});

test('timetable enforces full-duration half-hour slot coverage', () => {
  // slot-001 is Wednesday (day 2) 20:00-21:30 => slots 2*48 + 40, 41, 42
  const exactSlots = new Set([2 * 48 + 40, 2 * 48 + 41, 2 * 48 + 42]);
  const fullMatch = runFilter({ types: new Set(['ice-hockey']), slots: exactSlots });
  assert.equal(fullMatch.length, 1);
  assert.equal(fullMatch[0].s.id, 'slot-001');

  // Missing the final 30-minute block (21:00-21:30) must exclude slot-001
  const partialSlots = new Set([2 * 48 + 40, 2 * 48 + 41]);
  const partialMatch = runFilter({ types: new Set(['ice-hockey']), slots: partialSlots });
  assert.equal(partialMatch.length, 0);
});

test('availability never treats unknown or missing status as open', () => {
  const openOnly = runFilter({ available: 'open' });
  assert.ok(openOnly.length > 0);
  assert.ok(openOnly.every(r => r.s.availability?.status === 'open'));

  const unknownOnly = runFilter({ available: 'unknown' });
  assert.ok(unknownOnly.length > 0);
  assert.ok(unknownOnly.every(r => (r.s.availability?.status || 'unknown') === 'unknown'));

  // Synthetic schedule with missing availability object
  const synthetic = { ...rows[0], s: { ...rows[0].s, availability: undefined } };
  assert.equal(matchMod.matches(synthetic, baseFilter({ available: 'open' })), false);
  assert.equal(matchMod.matches(synthetic, baseFilter({ available: 'unknown' })), true);
});

test('age, price, beginner, trial, and english filters work accurately including unknown edge cases', () => {
  const kids = runFilter({ age: 'kids' });
  const teens = runFilter({ age: 'teens' });
  const adults = runFilter({ age: 'adults' });
  const seniors = runFilter({ age: 'seniors' });
  assert.ok(kids.length > 0 && teens.length > 0 && adults.length > 0 && seniors.length > 0);

  // Unknown ageRange + missing ageGroup must NOT match an age filter
  const unknownAge = { ...rows[0], s: { ...rows[0].s, ageRange: { min: null, max: null }, ageGroup: null } };
  assert.equal(matchMod.matches(unknownAge, baseFilter({ age: 'kids' })), false);

  const freeOnly = runFilter({ price: '0' });
  assert.ok(freeOnly.length > 0);
  assert.ok(freeOnly.every(r => (r.s.feeMonthlyAmount ?? r.club.membership?.feeMonthlyAmount) === 0));

  const under10 = runFilter({ price: '10' });
  assert.ok(under10.length > freeOnly.length);
  assert.ok(under10.every(r => (r.s.feeMonthlyAmount ?? r.club.membership?.feeMonthlyAmount) <= 10));

  const beginners = runFilter({ beginner: true });
  assert.ok(beginners.length > 0);
  assert.ok(beginners.every(r => ['beginner', 'all-levels'].includes(r.s.skillLevel)));

  const english = runFilter({ english: true });
  assert.ok(english.length > 0);
  assert.ok(english.every(r => (r.s.languages || r.club.languages || []).includes('en')));

  const trial = runFilter({ trial: true });
  assert.ok(trial.length > 0);
  assert.ok(trial.every(r => (r.s.freeTrial ?? r.club.trial?.freeTrial) === true));
});

console.log(`Activity filter tests PASSED: ${passed} test suites.`);
