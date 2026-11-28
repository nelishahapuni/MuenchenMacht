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
