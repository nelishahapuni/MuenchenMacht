// Display labels for the taxonomy used in clubs.json.
// The data uses machine codes ("sports_club"); the UI shows human names.
export const CATEGORY = {
  sports_club:          'Sports',
  social_volunteering:  'Volunteering',
  civic_emergency:      'Civic & emergency',
  neighborhood_culture: 'Neighborhood & culture',
  youth_family:         'Youth & family'
};

export const DAY = {
  Monday: 'Mon', Tuesday: 'Tue', Wednesday: 'Wed',
  Thursday: 'Thu', Friday: 'Fri', Saturday: 'Sat', Sunday: 'Sun'
};

export const ROLE = {
  coach:           'Coach',
  volunteer_lead:  'Volunteer lead',
  club_admin:      'Club admin',
  initiative_host: 'Initiative host'
};

export const label = (map, key) =>
  map[key] || key.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());

/* ===== Option lists for the organizer creation forms =====
   Drawn from the values already present in events.json and clubs.json, so a
   newly created record uses the same vocabulary the filters and cards expect.
   Each entry is [value, label]. */

export const EVENT_CATEGORIES = [
  ['Sports', 'Sports'],
  ['Volunteering', 'Volunteering'],
  ['Civic', 'Civic'],
  ['Community', 'Community'],
  ['Arts', 'Arts']
];

export const CLUB_CATEGORIES = Object.entries(CATEGORY);

export const ROLES = Object.entries(ROLE);

export const DAYS = [
  ['Monday', 'Monday'], ['Tuesday', 'Tuesday'], ['Wednesday', 'Wednesday'],
  ['Thursday', 'Thursday'], ['Friday', 'Friday'], ['Saturday', 'Saturday'],
  ['Sunday', 'Sunday']
];

export const SEASONS = [
  ['year_round', 'All year round'],
  ['winter_only', 'Winter only'],
  ['summer_only', 'Summer only'],
  ['school_term', 'During school term']
];

export const AGE_GROUPS = [
  ['adults', 'Adults'], ['youth', 'Youth'], ['children', 'Children'],
  ['seniors', 'Seniors'], ['all-ages', 'All ages']
];

export const GENDERS = [
  ['all-genders', 'All genders'], ['women', 'Women'], ['men', 'Men']
];

export const SKILL_LEVELS = [
  ['beginner', 'Beginner'], ['intermediate', 'Intermediate'],
  ['advanced', 'Advanced'], ['mixed', 'Mixed ability']
];

export const LEVEL_TAGS = [
  'no-experience-needed', 'beginner-friendly', 'intermediate', 'advanced-league'
];

export const AUDIENCE_TAGS = [
  'students-and-young-adults', 'adults-all-ages', 'families', 'seniors',
  'all-genders', 'newcomers-welcome'
];

export const VIBE_TAGS = [
  'community-first', 'casual-fun', 'competitive-ambition',
  'social-drinks-after', 'hands-on', 'family-friendly'
];

export const LANGUAGES = [
  ['de', 'German'], ['en', 'English'], ['tr', 'Turkish'],
  ['uk', 'Ukrainian'], ['ar', 'Arabic'], ['fr', 'French']
];

/* The placeholder artwork shipped in /assets/img. An organizer who has no
   image yet picks one of these and the card still looks finished. */
export const PLACEHOLDERS = [
  ['/assets/img/placeholder1.svg', 'Placeholder 1 — matcha'],
  ['/assets/img/placeholder2.svg', 'Placeholder 2 — rose'],
  ['/assets/img/placeholder3.svg', 'Placeholder 3 — sage'],
  ['/assets/img/placeholder4.svg', 'Placeholder 4 — blossom'],
  ['/assets/img/placeholder5.svg', 'Placeholder 5 — deep matcha'],
  ['/assets/img/placeholder6.svg', 'Placeholder 6 — berry']
];
