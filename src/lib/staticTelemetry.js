import { listenForArticleCatalog, trackRepeatVisit } from './productEvents.js';
import { inject } from '@vercel/analytics';
import { injectSpeedInsights } from '@vercel/speed-insights';
import { filterPageView, filterVital, shouldLoadTelemetry, trackablePath } from './telemetry.js';

if (shouldLoadTelemetry()) {
  listenForArticleCatalog();
  inject({ mode: 'production', beforeSend: filterPageView });
  trackRepeatVisit();
  injectSpeedInsights({ route: trackablePath(window.location.pathname), beforeSend: filterVital });
}
