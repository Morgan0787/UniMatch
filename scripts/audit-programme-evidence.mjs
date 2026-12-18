// Read-only audit of a PUBLIC_CATALOG_SELECT snapshot. No credentials or writes.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const rows = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const keys = ['teachingLanguage', 'tuition', 'languageRequirement', 'languageThreshold', 'deadline', 'scholarships'];
const pilot = ['032', '033', '035', '038'].map(n => 'oc90-' + n + (n === '035' ? '-applied' : '') + '-computer-science-bachelor-review');
const ids = new Set();
const programmes = rows.flatMap(({ catalog, country, name }) => {
  assert.equal(catalog.state, 'published');
  return catalog.programmes.map(p => {
    assert.ok(p.id && !ids.has(p.id));
    ids.add(p.id);
    const facts = Object.fromEntries(keys.map(key => {
      const f = p[key];
      const evidence = f?.historical ?? f;
      const sources = (evidence?.sourceIds ?? []).map(id => catalog.sources[id]);
      const documented = sources.length > 0 && sources.every(s => s?.checkedAt && /^https?:\/\//.test(s.url));
      return [key, {
        status: f?.status ?? 'unknown', season: evidence?.referenceSeason ?? f?.season ?? null,
        confirmed: documented && f?.status === 'current_verified' && f.applicability === 'confirmed' && f.value != null,
        sources: sources.map(s => ({ url: s?.url, checked: s?.checkedAt })),
      }];
    }));
    const rank = pilot.includes(p.id) ? 0 : country === 'Poland' ? 1 : p.field?.value === 'computer_science' ? 2 : 3;
    return { id: p.id, country, name, rank, facts };
  });
}).sort((a, b) => a.rank - b.rank || a.id.localeCompare(b.id));
assert.ok(pilot.every(id => ids.has(id)), 'Pilot programme missing');
const coverage = [4, 25, 50, programmes.length].filter(n => n <= programmes.length).map(size => {
  const batch = programmes.slice(0, size);
  return { size, ...Object.fromEntries(keys.map(k => [k, batch.filter(p => p.facts[k].confirmed).length])) };
});
console.log(JSON.stringify({ coverage, programmes }, null, 2));
