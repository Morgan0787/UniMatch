// Offline pilot. Passing the format check is never authority to publish.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const reference = JSON.parse(readFileSync(new URL('../docs/qa/city-costs-2026-12-19.json', import.meta.url)));
const rows = process.argv[2] ? JSON.parse(readFileSync(process.argv[2], 'utf8').replace(/^\uFEFF/, '')) : reference;
const byCity = new Map(reference.map(row => [row.city, row]));
assert.equal(byCity.size, 10);
assert.ok(Array.isArray(rows) && rows.length > 0);
const seen = new Set();
const fields = ['housing', 'food', 'transport'];
const counts = [0, 0, 0];
for (const row of rows) {
  const expected = byCity.get(row.city);
  assert.ok(expected && !seen.has(row.city), 'Unknown or duplicate city: ' + row.city);
  seen.add(row.city);
  assert.deepEqual(Object.keys(row).sort(), ['city', 'source_url', 'currency', ...fields, 'scope', 'year'].sort());
  assert.equal(new URL(row.source_url).protocol, 'https:');
  assert.ok(['PLN', 'EUR', 'RON'].includes(row.currency));
  assert.ok(typeof row.scope === 'string' && row.scope.trim());
  assert.ok(row.year === null || /^\d{4}\/\d{2}$/.test(row.year));
  for (const key of ['source_url', 'currency', 'year', ...fields]) {
    assert.deepEqual(row[key], expected[key], row.city + ' ' + key + ' differs from pilot, review source');
  }
  fields.forEach((key, i) => {
    const pair = row[key];
    if (pair === null) return;
    assert.ok(Array.isArray(pair) && pair.length === 2 && pair.every(n => Number.isFinite(n) && n > 0) && pair[0] <= pair[1]);
    counts[i]++;
  });
}
console.log({ cities: seen.size, housing: counts[0], food: counts[1], transport: counts[2], status: 'draft only, review scope manually' });
