import assert from 'node:assert/strict';
import { dueForReview, loadStudyCosts, seed } from './lib/study-costs.mjs';
import { importSql } from './study-cost-import.mjs';
import { loadHousingReferences, programmeHousing, winterRent } from '../src/lib/studyHousing.js';
import { polishPlanning } from './poland-admissions.mjs';

const rows = seed.map(row => ({ ...structuredClone(row), university_id: crypto.randomUUID() }));
const fake = (data, count = data.length, error = null) => ({
  from(table) {
    assert.equal(table, 'study_cost_references');
    return { select() { return this; }, eq() { return this; }, in() { return this; },
      abortSignal() { return this; }, data, count, error };
  },
});
assert.equal(rows.length, 10);
assert.deepEqual(await loadStudyCosts(fake([...rows].reverse())), rows);
assert.deepEqual(await loadHousingReferences(fake(rows)), rows);
for (const client of [fake(rows.slice(1), 10), fake([], 0, { code: 'unavailable' })]) {
  await assert.rejects(loadHousingReferences(client), /housing_unavailable/);
  await assert.rejects(loadStudyCosts(client), /incomplete/);
}
await assert.rejects(loadStudyCosts(fake([...rows.slice(1), rows.at(-1)])), /identity/);
await assert.rejects(loadStudyCosts(fake(rows.slice(1))), /incomplete/);
assert.deepEqual(dueForReview(rows, '2027-01-18'), []);
assert.equal(dueForReview(rows, '2027-01-19').length, 10);
for (const r of rows) {
  const room = programmeHousing(rows, r.institution_id, r.programme_id);
  assert.equal(room.total, winterRent(r.housing).total);
  assert.equal(room.ceiling, winterRent(r.housing).ceiling);
  assert.equal(room.href, r.housing.sources[0]);
  assert.equal(programmeHousing(rows, 'wrong-campus', r.programme_id), null);
  assert.equal(programmeHousing(rows, r.institution_id, 'wrong-programme'), null);
  assert.equal(programmeHousing([r, r], r.institution_id, r.programme_id), null);
}
for (const mutate of [
  row => { row.housing.sources = ['javascript:invalid']; },
  row => { row.location.cityId = 'other'; },
  row => { row.tuition.amount = -1; },
  row => { row.tuition.feeYear = '2027/28'; },
  row => { row.location.cityStatus = 'verified'; },
]) {
  const bad = structuredClone(rows);
  mutate(bad[0]);
  await assert.rejects(loadStudyCosts(fake(bad)), /invalid_study_cost/);
}
const pwr = rows.find(r => r.institution_id === 'oc90-035');
const institution = { slug: pwr.institution_id, country: 'Poland', studyCost: pwr,
  programmes: [{ id: pwr.programme_id, name: pwr.location.name, degree: 'Bachelor', field: 'computer_science', country: 'Poland' }] };
const semester = () => polishPlanning([institution]).find(s => s.semester).semester;
assert.deepEqual(semester(), { tuition: 8900, monthlyRent: 740, months: 5 });
pwr.tuition.amount += 1;
pwr.housing.amount += 2;
assert.deepEqual(semester(), { tuition: 8901, monthlyRent: 742, months: 5 });
assert.throws(() => importSql([seed[0], seed[0]]), /invalid_import_batch/);
assert.doesNotMatch(importSql(), /update public\.universities/i);
console.log('Study costs OK: ten references, split rates, scope, partial reads, source URLs, calculator and review dates.');
