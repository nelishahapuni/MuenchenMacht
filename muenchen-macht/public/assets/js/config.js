// Single place to flip the app from mock data to a real backend.
// Deploying later: set MODE = 'api' and API_BASE to your server, nothing else changes.
export const CONFIG = {
  MODE: 'mock',                 // 'mock' | 'api'
  MOCK_BASE: '/data',           // static JSON files shipped with the site
  API_BASE: '/api',             // e.g. 'https://api.muenchen-macht.example/v1'
  SITE_NAME: 'Muenchen Macht',
  FAKE_LATENCY_MS: 120          // makes loading states visible while mocking
};
