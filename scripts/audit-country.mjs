// Offline inventory of a PUBLIC_CATALOG_SELECT snapshot. Presence is not eligibility.
import { readFileSync } from 'node:fs';
import { PUBLIC_CATALOG_PAGE_SIZE } from '../src/lib/admissions/catalog.js';
import { adaptPublicCatalog } from '../src/lib/admissions/publicCatalog.js';
import { projectSeoInstitutions } from './seo-catalog.mjs';
import { buildDiscoveryPages } from './seo-pages.mjs';
import { reviewPolishFee } from './poland-admissions.mjs';

const [, , file, country = 'Poland'] = process.argv;
if (!file) throw new Error('Usage: node scripts/audit-country.mjs snapshot.json [country]');
const rows = JSON.parse(readFileSync(file, 'utf8'));
if (!Array.isArray(rows)) throw new Error('Expected an array of public catalog rows');
const catalog = adaptPublicCatalog(rows);
if (catalog.issues.length || catalog.institutions.length !== rows.length) {
  throw new Error('Incomplete adaptation. Inspect public catalog issues before counting.');
}
const institutions = catalog.institutions.filter(i => i.country === country);
if (!institutions.length) throw new Error('Country missing from snapshot: ' + country);
const projected = projectSeoInstitutions(catalog);
const paths = new Set(buildDiscoveryPages(projected).pages.map(page => page.path));
const programmes = institutions.flatMap(i => i.programmes);
const tuitionStatuses = {};
for (const programme of programmes) {
  const status = programme.facts.tuition?.status ?? 'unknown';
  tuitionStatuses[status] = (tuitionStatuses[status] ?? 0) + 1;
}
const profiles = institutions.map(i => ({
  id: i.institutionId, name: i.name, city: i.city, programmes: i.programmes.length,
  profileGenerated: paths.has('/universities/' + i.institutionId),
}));
// Signals for editorial review only. Never infer an annual price or change a match.
const review = institutions.flatMap(institution => institution.programmes.map(programme => {
  const fact = programme.facts.tuition;
  const price = fact?.historical?.value ?? fact?.value;
  const evidence = fact?.historical ?? fact;
  const refs = (evidence?.sourceIds ?? []).map(key => institution.sources[key]);
  const years = [price?.feeYear, evidence?.referenceSeason, fact?.season, fact?.scope?.intakeYear]
    .map(value => String(value).match(/^(\d{4})(?:$|\/)/)?.[1]).filter(Boolean);
  const issues = [];
  const comparison = country === 'Poland' ? reviewPolishFee(institution, programme) : null;
  if (comparison && comparison !== 'same_price_check_applicability') issues.push(comparison);
  if (fact?.status !== 'current_verified' || fact?.applicability !== 'confirmed' || !price) issues.push('unconfirmed');
  if (!years.length) issues.push('unknown_year');
  if (years.some(year => Number(year) < institution.targetIntakeYear)) issues.push('prior_season');
  if (new Set(years).size > 1 || (fact?.status === 'current_verified'
    && years.some(year => Number(year) !== institution.targetIntakeYear))) issues.push('year_conflict');
  if (!refs.length || refs.some(source => !source?.checkedAt || !source.url)) issues.push('missing_evidence');
  return { programmeId: programme.id, intake: institution.targetIntakeYear, issues, comparison,
    feeYear: price?.feeYear ?? null, period: price?.period ?? null,
    sources: refs.filter(Boolean).map(({ url, checkedAt }) => ({ url, checkedAt })) };
})).filter(item => item.issues.length);
console.log(JSON.stringify({
  snapshotRows: rows.length, loaderPageSize: PUBLIC_CATALOG_PAGE_SIZE,
  country, institutions: institutions.length, programmes: programmes.length,
  missingInstitutionCity: profiles.filter(i => !i.city).length,
  programmesWithCampusText: programmes.filter(p => p.location?.value?.campus).length,
  tuitionStatuses, generatedProfiles: profiles.filter(i => i.profileGenerated).length,
  ...(country === 'Poland' ? { polandRoutes: Object.fromEntries([
    '/countries/poland', '/study/computer-science-in-poland',
  ].map(path => [path, paths.has(path)])) } : {}),
  profiles, tuitionReview: review,
}, null, 2));
