// Lightweight client-side DE/EN language state shared across pages.
// Persists in localStorage ("mm_lang"), defaults to German ("de"), and
// optionally accepts ?lang=de or ?lang=en in the URL for demo bookmarks.

const STORAGE_KEY = 'mm_lang';
const SUPPORTED = ['de', 'en'];

function readInitialLang() {
  try {
    const param = new URLSearchParams(location.search).get('lang');
    if (param && SUPPORTED.includes(param.toLowerCase())) {
      const normalized = param.toLowerCase();
      localStorage.setItem(STORAGE_KEY, normalized);
      return normalized;
    }
  } catch { /* ignore */ }

  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved && SUPPORTED.includes(saved)) return saved;
  } catch { /* ignore */ }

  return 'de';
}

let currentLang = readInitialLang();
document.documentElement.lang = currentLang;

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  const next = SUPPORTED.includes(lang) ? lang : 'de';
  if (next === currentLang) return currentLang;
  currentLang = next;
  document.documentElement.lang = next;
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch { /* ignore */ }
  window.dispatchEvent(new CustomEvent('mm:langchange', { detail: { lang: next } }));
  return currentLang;
}

export function onLangChange(handler) {
  const listener = (ev) => handler(ev.detail?.lang || currentLang);
  window.addEventListener('mm:langchange', listener);
  return () => window.removeEventListener('mm:langchange', listener);
}

export function pick(entry, lang = currentLang) {
  if (entry && typeof entry === 'object' && (lang in entry || 'de' in entry || 'en' in entry)) {
    return entry[lang] ?? entry.de ?? entry.en ?? '';
  }
  return entry ?? '';
}
