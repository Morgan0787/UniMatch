// Compare two saved PUBLIC_CATALOG_SELECT exports. No writes, downloads or status changes.
import { readFileSync } from 'node:fs';
import { isDeepStrictEqual } from 'node:util';
import assert from 'node:assert/strict';
import { adaptPublicCatalog } from '../src/lib/admissions/publicCatalog.js';
import pilot from '../docs/qa/poland-locations.json' with { type: 'json' };

const keys = ['name', 'teachingLanguage', 'tuition', 'languageThreshold', 'languageRequirement', 'deadline', 'scholarships', 'location'];
function snapshot(file) {
  const rows = JSON.parse(readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  const catalog = adaptPublicCatalog(rows);
  assert.ok(rows.length && !catalog.issues.length && rows.length === catalog.institutions.length,
    'Incomplete or invalid snapshot. Review the catalog before comparing.');
  return pilot.locations.map(({ programmeId, institutionId }) => {
    const institution = catalog.institutions.find(i => i.institutionId === institutionId);
    const p = institution?.programmes.find(item => item.id === programmeId);
    if (!p) return { programmeId, facts: null };
    const facts = { intakeYear: institution.targetIntakeYear, city: institution.city };
    for (const key of keys) {
      const fact = p.facts[key];
      const ids = [...new Set([...(fact?.sourceIds ?? []), ...(fact?.historical?.sourceIds ?? [])])].sort();
      facts[key] = {
        status: fact?.status ?? 'unknown', applicability: fact?.applicability ?? null,
        value: fact?.value ?? null, prior: fact?.historical?.value ?? null,
        referenceSeason: fact?.historical?.referenceSeason ?? null, season: fact?.season ?? null,
        scope: fact?.scope ?? null, checkedAt: fact?.historical?.checkedAt ?? null,
        sources: ids.map(id => ({ url: institution.sources[id].url, checkedAt: institution.sources[id].checkedAt })),
      };
    }
    return { programmeId, facts };
  });
}

function diff(previous, current) {
  return current.flatMap(({ programmeId, facts }) => {
    const old = previous.find(p => p.programmeId === programmeId)?.facts ?? null;
    if (!old && !facts) return [];
    if (!old || !facts) return [{ programmeId, change: facts ? 'added' : 'missing', before: old, after: facts }];
    return Object.keys(facts).filter(key => !isDeepStrictEqual(old[key], facts[key]))
      .map(key => ({ programmeId, change: key, before: old[key], after: facts[key] }));
  });
}

const [, , before, after] = process.argv;
assert.ok(before && after, 'Usage: node scripts/review-poland-changes.mjs previous.json current.json');
const previous = snapshot(before);
assert.ok(previous.some(p => p.facts), 'No pilot programmes in baseline');
if (after === '--self-test') {
  const changed = structuredClone(previous);
  const item = changed.find(p => p.facts);
  item.facts.tuition.value = { amount: 1, currency: 'PLN', period: 'semester' };
  assert.deepEqual(diff(previous, previous), []);
  const result = diff(previous, changed);
  assert.equal(result.length, 1);
  assert.equal(result[0].change, 'tuition');
  assert.equal(result[0].programmeId, item.programmeId);
  assert.deepEqual(diff(changed, structuredClone(changed)), []);
  item.facts = null;
  assert.equal(diff(previous, changed)[0].change, 'missing');
  assert.equal(diff(changed, previous)[0].change, 'added');
  console.log('Passed: unchanged snapshots, one tuition edit, removal and return.');
} else {
  const current = snapshot(after);
  console.log(JSON.stringify({ status: 'review_only',
    absent: current.filter(p => !p.facts).map(p => p.programmeId),
    changes: diff(previous, current) }, null, 2));
}
