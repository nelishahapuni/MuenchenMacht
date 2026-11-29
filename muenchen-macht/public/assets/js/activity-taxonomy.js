// Central hierarchical taxonomy for desktop activity discovery.
// Unknown disciplines in clubs.json are automatically added under "Weitere Aktivitäten".
export const taxonomy = [
  ['Sport & Bewegung', [
    ['Ballsport', ['football', 'handball', 'basketball', 'volleyball']],
    ['Rückschlagsport', ['badminton', 'table-tennis', 'tennis']],
    ['Kampfsport', ['judo', 'karate', 'taekwondo', 'boxing']],
    ['Weitere Sportarten', ['ice-hockey', 'gymnastics', 'swimming', 'athletics', 'dance', 'climbing']]
  ]],
  ['Musik & Gesang', [
    ['Gesang', ['choir', 'church-choir', 'children-choir', 'gospel-choir']],
    ['Instrumentalmusik', ['orchestra', 'brass-music', 'brass-band', 'instrumental-music']]
  ]],
  ['Kunst & Kultur', [
    ['Darstellende Kunst', ['theatre', 'musical', 'improv']],
    ['Kreatives', ['painting', 'photography', 'crafts']]
  ]],
  ['Kinder & Jugend', [
    ['Jugendgruppen', ['scouting', 'parish-youth', 'church-youth', 'youth-group', 'youth-fire-brigade']]
  ]],
  ['Ehrenamt & Soziales', [
    ['Soziales Engagement', ['senior-support', 'food-rescue', 'neighborhood-assistance', 'integration', 'visiting-service']],
    ['Tiere & Rettung', ['animal-welfare', 'fire-brigade', 'rescue-service']]
  ]],
  ['Nachbarschaft & Umwelt', [
    ['Gemeinschaft', ['repair-cafe', 'urban-gardening', 'environmental-care', 'neighborhood-initiative', 'family-workshop']]
  ]],
  ['Tradition & Brauchtum', [
    ['Traditionspflege', ['traditional-music', 'traditional-costume', 'tradition']]
  ]]
];

// Normalize exact-synonym discipline slugs across legacy and expanded datasets
// so the tree never renders duplicate labels or cross-branch collisions.
export const disciplineAliases = {
  theater: 'theatre',
  scouts: 'scouting',
  'senior-assistance': 'senior-support',
  'neighbourhood-assistance': 'neighborhood-assistance',
  'childrens-choir': 'children-choir'
};

export const labels = {
  football: 'Fußball',
  handball: 'Handball',
  basketball: 'Basketball',
  volleyball: 'Volleyball',
  badminton: 'Badminton',
  'table-tennis': 'Tischtennis',
  tennis: 'Tennis',
  judo: 'Judo',
  karate: 'Karate',
  taekwondo: 'Taekwondo',
  boxing: 'Boxen',
  'ice-hockey': 'Eishockey',
  gymnastics: 'Turnen',
  swimming: 'Schwimmen',
  athletics: 'Leichtathletik',
  dance: 'Tanzen',
  climbing: 'Klettern',
  choir: 'Chor',
  'church-choir': 'Kirchenchor',
  'children-choir': 'Kinderchor',
  'childrens-choir': 'Kinderchor',
  'gospel-choir': 'Gospelchor',
  orchestra: 'Orchester',
  'brass-music': 'Blasmusik',
  'brass-band': 'Blaskapelle',
  'instrumental-music': 'Instrumentalmusik',
  theatre: 'Theater',
  theater: 'Theater',
  musical: 'Musical',
  improv: 'Improtheater',
  painting: 'Malerei',
  photography: 'Fotografie',
  crafts: 'Handwerk',
  scouts: 'Pfadfinder',
  scouting: 'Pfadfinder',
  'parish-youth': 'Pfarrjugend',
  'church-youth': 'Kirchliche Jugend',
  'youth-group': 'Jugendgruppe',
  'youth-fire-brigade': 'Jugendfeuerwehr',
  'senior-assistance': 'Seniorenhilfe',
  'senior-support': 'Seniorenhilfe',
  'food-rescue': 'Lebensmittelrettung',
  'neighborhood-assistance': 'Nachbarschaftshilfe',
  'neighbourhood-assistance': 'Nachbarschaftshilfe',
  integration: 'Integration',
  'visiting-service': 'Besuchsdienst',
  'animal-welfare': 'Tierschutz',
  'fire-brigade': 'Feuerwehr',
  'rescue-service': 'Rettungsdienst',
  'repair-cafe': 'Repair-Café',
  'urban-gardening': 'Gemeinschaftsgarten',
  'environmental-care': 'Umweltschutz',
  'neighborhood-initiative': 'Quartiersinitiative',
  'family-workshop': 'Familienwerkstatt',
  'traditional-music': 'Volksmusik',
  'traditional-costume': 'Trachtenverein',
  tradition: 'Brauchtum'
};

export const districts = [
  'Altstadt-Lehel',
  'Ludwigsvorstadt-Isarvorstadt',
  'Maxvorstadt',
  'Schwabing-West',
  'Au-Haidhausen',
  'Sendling',
  'Sendling-Westpark',
  'Schwanthalerhöhe',
  'Neuhausen-Nymphenburg',
  'Moosach',
  'Milbertshofen-Am Hart',
  'Schwabing-Freimann',
  'Bogenhausen',
  'Berg am Laim',
  'Trudering-Riem',
  'Ramersdorf-Perlach',
  'Obergiesing-Fasangarten',
  'Untergiesing-Harlaching',
  'Thalkirchen-Obersendling-Forstenried-Fürstenried-Solln',
  'Hadern',
  'Pasing-Obermenzing',
  'Aubing-Lochhausen-Langwied',
  'Allach-Untermenzing',
  'Feldmoching-Hasenbergl',
  'Laim'
];

export const days = [
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
  'Sunday'
];

export const dayLabels = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
