import { track } from '@vercel/analytics';

const events = new Set([
  'article_catalog', 'article_profile', 'survey_start', 'survey_complete', 'program_open',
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

// Classify public navigation only. Never forward the URL or the student's filters.
export function discoveryEvent(page, destination) {
  if (!['https:', 'http:'].includes(destination.protocol)) return null;
  if (/^\/universities\/[^/]+\/?$/.test(page.pathname)) {
    return destination.origin !== page.origin ? 'university_outbound' : null;
  }
  if (destination.origin !== page.origin || !/^\/(?:ru\/|uz\/)?(?:guides|study|countries)\//i.test(page.pathname)) return null;
  if (/^\/(?:ru\/|uz\/)?search\/?$/i.test(destination.pathname)) return 'article_catalog';
  if (/^\/universities\/[^/]+\/?$/.test(destination.pathname)) return 'article_profile';
  return null;
}

export function listenForArticleCatalog() {
  const onClick = event => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest('a[href]');
    if (!link || !link.closest('.discovery-card') || link.closest('.discovery-details') || event.defaultPrevented) return;
    const name = discoveryEvent(window.location, new URL(link.href, window.location.href));
    if (name) trackProductEvent(name);
  };
  document.addEventListener('click', onClick);
  return () => document.removeEventListener('click', onClick);
}
