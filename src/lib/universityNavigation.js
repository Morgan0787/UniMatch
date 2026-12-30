import { safeLoginReturn } from './loginReturn.js';

const RETURN_ROUTES = new Map([
  ['/', '/'],
  ['/home', '/'],
  ['/search', '/Search'],
  ['/ru/search', '/ru/Search'],
  ['/uz/search', '/uz/Search'],
  ['/recommendations', '/Recommendations'],
  ['/profile', '/Profile'],
  ['/admissionssurvey', '/AdmissionsSurvey'],
]);

function returnRoute(path) {
  return path.split(/[?#]/, 1)[0].toLowerCase().replace(/\/$/, '') || '/';
}

export function universityReturnPath(value) {
  const safe = safeLoginReturn(value);
  if (safe === '/' && value !== '/') return '/Search';
  const canonical = RETURN_ROUTES.get(returnRoute(safe));
  if (!canonical) return '/Search';
  const suffix = safe.slice(safe.search(/[?#]|$/));
  return canonical + suffix;
}

export function isRecommendationsReturn(path) {
  return returnRoute(universityReturnPath(path)) === '/recommendations';
}

export function publicProfilePath(university, programmeId = undefined) {
  const catalog = university?.admissionCatalog;
  const institutionId = catalog?.identity?.institutionId;
  if (catalog?.status !== 'valid' || typeof institutionId !== 'string' || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(institutionId)) return null;
  const path = `/universities/${institutionId}`;
  return programmeId && catalog.programmes?.[0]?.id !== programmeId && catalog.programmes?.some(p => p.id === programmeId)
    ? path + '?programme=' + encodeURIComponent(programmeId) : path;
}

export function universityPageUrl(id, from = '/Search', programmeId = '') {
  const params = new URLSearchParams({ id, from: universityReturnPath(from) });
  if (typeof programmeId === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(programmeId)) params.set('programme', programmeId);
  return `/University?${params}`;
}
