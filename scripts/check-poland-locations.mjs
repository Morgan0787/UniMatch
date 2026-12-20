import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { adaptPublicCatalog } from '../src/lib/admissions/publicCatalog.js';
import { calculateFirstYear } from '../src/lib/firstYearCosts.js';
import { polishCourse, polishIntro, polishPlanning, polishProfile, reviewPolishFee, winterRent } from './poland-admissions.mjs';
import { projectSeoInstitutions } from './seo-catalog.mjs';
import { previewHousing, resolveStudyLocation } from './lib/resolveStudyLocation.mjs';

const read = path => JSON.parse(readFileSync(path, 'utf8'));
const draft = read(new URL('../docs/qa/poland-locations.json', import.meta.url));
const { locations, housing } = draft;
const warsaw = housing.find(rate => rate.id === 'wut-riviera-twin-2026');
assert.equal(winterRent(warsaw).total, 3200);
assert.equal(winterRent({ ...warsaw, effectiveThrough: '2027-02-27' }), null);
assert.equal(winterRent({ ...warsaw, effectiveFrom: '2026-10-02' }), null);
const aghRate = housing.find(rate => rate.id === 'agh-ds9-twin-2026');
assert.equal(winterRent(aghRate).total, 3330);
assert.equal(winterRent({ ...aghRate, rates: aghRate.rates.slice(1) }), null);
assert.equal(winterRent({ ...aghRate, rates: [...aghRate.rates, aghRate.rates[0]] }), null);
assert.equal(winterRent(housing.find(rate => rate.id === 'tul-iii-ix-twin-2026')).total, 3000);
assert.equal(locations.length, 10);
assert.equal(new Set(locations.map(row => row.programmeId)).size, locations.length);
assert.equal(new Set(housing.map(row => row.cityId)).size, 6);
assert.equal(new Set(housing.map(row => row.institutionId)).size, 10);
const merkury = housing.find(rate => rate.id === 'kue-merkury-twin-2026');
assert.deepEqual(winterRent(merkury), { calculation: '4 × 680 PLN + 1 × 680–748 PLN', total: 3400, ceiling: 3468 });
for (const maxAmount of [679, NaN, '748', null]) {
  assert.equal(winterRent({ ...merkury, rates: [merkury.rates[0], { ...merkury.rates[1], maxAmount }] }), null);
}
assert.equal(winterRent(housing.find(rate => rate.id === 'put-ds2-twin-2026')).total, 3000);
for (const row of [...locations, ...housing]) {
  assert.ok(row.sources.length && row.note);
  for (const url of row.sources) assert.equal(new URL(url).protocol, 'https:');
}
const catalog = process.argv[2] ? adaptPublicCatalog(read(process.argv[2])) : null;
if (catalog) {
  assert.deepEqual(catalog.issues, []);
  const universities = projectSeoInstitutions(catalog);
  const put = universities.find(item => item.slug === 'oc90-036');
  const ai = put.programmes.find(p => p.name === 'Artificial Intelligence');
  assert.equal(ai.tuition.usd, null, 'Do not double the first semester for annual comparisons');
  assert.equal(polishCourse(put), null, 'AI is not one of the CS examples');
  const [section] = polishProfile(put);
  assert.match(section.paragraphs[0], /2,460 EUR.*8,800 PLN/);
  assert.match(section.paragraphs[1], /3,000 PLN.*500 PLN/);
  assert.deepEqual(polishProfile({ ...put, programmes: [{ ...ai, teachingLanguage: 'Polish' }] }), []);
  const rooms = polishPlanning(universities).find(s => s.heading.includes('student room'));
  assert.equal(rooms.id, 'student-housing');
  assert.equal(rooms.table.rows.length, 10);
  const amounts = rooms.table.rows.map(row => row.total);
  assert.deepEqual(amounts, [...amounts].sort((a, b) => a - b));
  assert.equal(universities.filter(polishCourse).length, 5);
  for (const [id, amount, intro, detail] of [
    ['oc90-031', '2,600 PLN', /payment schedule/, /€4,400.*€4,800/],
    ['oc90-034', '3,350 PLN', /some classes are in Polish/, /3,000 PLN.*6,000 PLN/],
    ['oc90-037', '2,850 PLN', /Data Engineering/, /10,000 PLN.*9,000 PLN/],
    ['oc90-045', '3,900 PLN', /Business Informatics/, /3,410 PLN/],
  ]) {
    const institution = universities.find(item => item.slug === id);
    assert.equal(polishCourse(institution), null);
    assert.match(polishIntro(institution), intro);
    const [profile] = polishProfile(institution);
    assert.match(profile.paragraphs[0], detail);
    assert.ok(profile.paragraphs[1].includes(amount));
    assert.ok(profile.links.every(l => l.href.startsWith('https://')));
    const row = rooms.table.rows.find(r => r.cells[1].href === '/universities/' + id);
    assert.equal(row.cells[3], amount);
    assert.deepEqual(polishProfile({ ...institution, programmes: [{ ...institution.programmes[0], field: 'other' }] }), []);
  }
  assert.equal(polishPlanning([put]).length, 0);
  const kue = universities.find(item => item.slug === 'oc90-044');
  assert.equal(polishCourse(kue).entry.fee.amount, 6200);
  assert.ok(rooms.table.rows.some(row => row.cells[0] === 'Kraków · Merkury'
    && row.cells[1].label === kue.name && row.cells[3] === '3,400–3,468 PLN'));
  assert.ok(rooms.table.rows.some(row => row.cells[0] === 'Poznań · DS2' && row.cells[3] === '3,000 PLN'));
}
function institutionFor(row) {
  if (catalog) return catalog.institutions.find(i => i.institutionId === row.institutionId);
  const fact = value => ({ value, status: 'current_verified', applicability: 'confirmed' });
  return { institutionId: row.institutionId, country: 'Poland', targetIntakeYear: 2027,
    programmes: [{ id: row.programmeId, facts: { name: fact(row.name),
      degree: fact({ level: 'Bachelor' }), teachingLanguage: fact('English') } }] };
}
for (const row of locations) {
  const institution = institutionFor(row);
  assert.ok(institution, row.institutionId);
  const p = institution.programmes.find(p => p.id === row.programmeId);
  assert.equal(p?.facts.name.value, row.name);
  assert.equal(p.facts.teachingLanguage.value, draft.language);
  assert.equal(p.facts.degree.value.level, draft.degree);
  assert.equal(institution.targetIntakeYear, draft.targetIntakeYear);
  assert.equal(institution.country, draft.country);
  const resolved = resolveStudyLocation(draft, institution, row.programmeId);
  assert.equal(resolved, ['oc90-035', 'oc90-032'].includes(row.institutionId) ? row : null);
  assert.equal(row.confirmedIntakeYear, null);
  assert.equal(row.campusId, null);
}
const w = locations.find(row => row.institutionId === 'oc90-035');
const pwr = institutionFor(w);
const price = { feeYear: '2026/27', period: 'semester', currency: 'PLN', amount: 8900 };
const review = changes => reviewPolishFee(pwr, { id: w.programmeId, facts: {
  tuition: { historical: { value: { ...price, ...changes } } },
} });
assert.equal(review({}), 'same_price_check_applicability');
assert.equal(review({ amount: 8901 }), 'price_conflict');
assert.equal(review({ currency: 'EUR' }), 'price_conflict');
assert.equal(review({ period: 'year' }), 'different_billing_period');
assert.equal(review({ feeYear: '2027/28' }), 'different_or_missing_season');
const stale = structuredClone(pwr);
stale.programmes.find(p => p.id === w.programmeId).facts.teachingLanguage.status = 'historical_reference';
assert.equal(resolveStudyLocation(draft, stale, w.programmeId), null);
const input = { id: 'pwr-t4-t6-twin-2026', months: 5, residence: 'T-4', occupants: 2,
  season: '2026/27', studentCategory: 'own_student' };
const preview = (change = {}, data = draft) => previewHousing(data, pwr, w.programmeId, { ...input, ...change });
const result = preview();
assert.equal(result.housing, 3700);
assert.equal(result.currency, 'PLN');
assert.equal(result.referenceOnly, true);
assert.equal(preview({ residence: 'T-6', months: 1 }).housing, 740);
const subtotal = calculateFirstYear({ housing: result.housing });
assert.equal(subtotal.net, 3700);
assert.ok(subtotal.missing.includes('tuition') && subtotal.missing.includes('insurance'));
for (const change of [{ season: '2027/28' }, { residence: 'T-15' }, { occupants: 1 },
  { studentCategory: 'other' }, { months: 0 }, { months: 1.5 }, { id: null }]) {
  assert.equal(preview(change), null);
}
for (const change of [{ institutionId: 'other-in-wroclaw' }, { cityId: 'pl-warsaw' },
  { amount: null }, { sources: [] }, { unit: 'bed_semester' }]) {
  assert.equal(preview({}, { ...draft, housing: [{ ...housing.find(rate => rate.id === input.id), ...change }] }), null);
}
assert.equal(preview({}, { ...draft, locations: [...locations, w] }), null);
assert.equal(previewHousing(draft, pwr, 'other-programme', input), null);
console.log('Poland locations OK (' + (catalog ? 'catalog snapshot' : 'local fixtures') +
  '): 2 direct, 8 candidates, 5 months in Wrocław = 3700 PLN, reference only.');
