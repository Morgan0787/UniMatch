// Offline analysis of the public catalogue. Never project fees from semester to year.
import { readFileSync } from 'node:fs';
import { toUsd } from '../src/lib/tuitionCurrency.js';
import rates from '../src/lib/tuitionExchangeRates.json' with { type: 'json' };
const europe = new Set(['Italy', 'Germany', 'Spain', 'United Kingdom', 'Lithuania', 'France', 'Austria', 'Hungary', 'Poland', 'Sweden', 'Finland', 'Netherlands', 'Belgium', 'Latvia', 'Ireland', 'Denmark']);
const data = JSON.parse(readFileSync(process.argv[2], 'utf8'));
const sample = data.filter(r => r.catalog.state === 'published' && europe.has(r.country))
  .flatMap(r => r.catalog.programmes.filter(p => p.degree?.value?.level === 'Bachelor').map(p => ({r, p})));
const fees = [];
for (const {r, p} of sample) {
  const f = p.tuition;
  const v = f?.value;
  if (f?.status !== 'current_verified' || f.applicability !== 'confirmed' || v?.period !== 'year'
    || !/^2027[/-](?:20)?28\b/.test(v.feeYear) || !f.sourceIds?.length) continue;
  const sources = f.sourceIds.map(key => r.catalog.sources[key]);
  const usd = toUsd(v.amount, v.currency);
  if (usd == null || !sources.every(s => s?.url && s.checkedAt)) continue;
  fees.push({ institution: r.name, country: r.country, programme: p.name.value, category: f.scope?.studentCategory || 'unspecified',
    amount: v.amount, currency: v.currency, usd: Math.round(usd), sources: sources.map(s => s.url) });
}
fees.sort((a,b) => a.usd - b.usd);
const n = fees.length;
console.log(JSON.stringify({ date: rates.date, sample: sample.length, comparable: n, excluded: sample.length - n,
  medianUsd: n ? (fees[Math.floor((n-1)/2)].usd + fees[Math.floor(n/2)].usd)/2 : null, fees }, null, 2));
