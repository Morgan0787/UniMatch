import { track } from '@vercel/analytics';

const events = new Set([
  'article_catalog', 'survey_start', 'survey_complete', 'program_open',
  'compare_add', 'compare_open', 'favorite_saved', 'university_outbound', 'repeat_visit',
]);

export function isProductEvent(name) { return events.has(name); }

export function trackProductEvent(name) {
  if (!isProductEvent(name) || typeof window === 'undefined' || !import.meta.env?.PROD
    || window.location.origin !== 'https://getunimatch.app') return;
  track(name);
}

export function trackRepeatVisit() {
  if (typeof window === 'undefined' || !import.meta.env?.PROD
    || window.location.origin !== 'https://getunimatch.app') return;
  try {
    if (recordVisit(window.sessionStorage, window.localStorage)) trackProductEvent('repeat_visit');
  } catch { /* Storage may be unavailable. */ }
}

export function recordVisit(session, local) {
  if (session.getItem('unimatch-visit')) return false;
  const returning = Boolean(local.getItem('unimatch-visited'));
  session.setItem('unimatch-visit', '1');
  local.setItem('unimatch-visited', '1');
  return returning;
}

export function listenForArticleCatalog() {
  const onClick = event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    const path = window.location.pathname.toLowerCase();
    if (!link || !(path.includes('/guides/') || path.startsWith('/study/'))) return;
    const url = new URL(link.href, window.location.href);
    if (url.origin === window.location.origin && /^\/(?:ru\/|uz\/)?search\/?$/i.test(url.pathname)) {
      trackProductEvent('article_catalog');
    }
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
