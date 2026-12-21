import { listenForArticleCatalog, trackRepeatVisit } from './productEvents.js';
import { bindStaticCurrency } from './displayQuote.js';
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { filterPageView, filterVital, shouldLoadTelemetry, trackablePath } from './telemetry.js';

bindStaticCurrency();
const menu = document.querySelector('.dc-page header details');
if (menu instanceof HTMLDetailsElement) {
  const closeOutside = event => {
    if (menu.open && !menu.contains(event.target)) menu.open = false;
  };
  document.addEventListener('pointerdown', closeOutside);
  document.addEventListener('focusin', closeOutside);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && menu.open) {
      menu.open = false;
      menu.querySelector('summary')?.focus();
    }
  });
  window.addEventListener('pagehide', () => { menu.open = false; });
}
if (shouldLoadTelemetry()) {
  listenForArticleCatalog();
  inject({ mode: 'production', beforeSend: filterPageView });
  trackRepeatVisit();
  injectSpeedInsights({ route: trackablePath(window.location.pathname), beforeSend: filterVital });
}
