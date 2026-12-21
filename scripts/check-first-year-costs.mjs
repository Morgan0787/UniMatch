import assert from 'node:assert/strict';
import { calculateFirstYear, displayEquivalent, presets, semesterSearch } from '../src/lib/firstYearCosts.js';
import { readCatalogState } from '../src/lib/catalogState.js';
import { toUsd, getDisplayCurrency, setDisplayCurrency, displayCurrencies, convertCurrency, formatMoney } from '../src/lib/tuitionCurrency.js';
import { equivalent } from '../src/lib/displayQuote.js';
import { describePublicFact } from '../src/lib/admissions/factPresentation.js';
assert.deepEqual(presets.debrecen, { currency: 'USD', tuition: 7000, living: 12 * 800 });
assert.deepEqual(presets.pecs, { currency: 'EUR', tuition: 2 * 2750, living: 12 * 700 });
for (const value of [NaN, 0, -1, 1.5, Infinity]) assert.equal(semesterSearch(value), null);
const search = new URL(semesterSearch(7500), 'https://getunimatch.app');
assert.equal(readCatalogState(search.searchParams).filters.budget, 7500);
assert.deepEqual(JSON.parse(search.searchParams.get('filters')), {
  country: 'Poland', degree: 'Bachelor', budget: 7500, budgetCurrency: 'USD',
});
for (const currency of ['PLN', 'GBP', 'EUR', 'USD']) {
  const target = getDisplayCurrency();
  const converted = convertCurrency(1000, currency, target);
  assert.equal(displayEquivalent(1000, currency), currency === target || converted == null
    ? '' : ' ≈ ' + formatMoney(converted, target, 'en'));
}
assert.equal(presets.bristol.tuition + presets.bristol.living, 32000);
assert.deepEqual(presets.bucharest, { currency: 'EUR', tuition: 2600, living: 6882 });
assert.equal(presets.manchester.tuition + presets.manchester.living, 54730);
assert.equal(presets.dublin.tuition + presets.dublin.living, 54943.5);
assert.ok(toUsd(presets.bristol.tuition, 'GBP') > 0);
const values = { tuition: 8000, housing: 4000, food: 2000, transport: 500, insurance: 300, oneOff: 200, aid: 1000, aidConfirmed: true };
assert.deepEqual(calculateFirstYear(values), { subtotal: 15000, aid: 1000, net: 14000, missing: [] });
assert.equal(calculateFirstYear({ ...values, aidConfirmed: false }).net, 15000);
assert.deepEqual(calculateFirstYear({ ...values, housing: '', food: 0 }).missing, ['housing']);
assert.equal(calculateFirstYear({ ...values, aid: 20000 }).net, 0);
assert.deepEqual(calculateFirstYear({ ...values, transport: -1 }).missing, ['transport']);
assert.equal(getDisplayCurrency(), 'USD');
assert.equal(convertCurrency(0, 'GBP', 'EUR'), 0);
for (const invalid of [NaN, Infinity, -1]) assert.equal(convertCurrency(invalid, 'GBP', 'USD'), null);
assert.equal(convertCurrency(500, 'XXX', 'USD'), null);
assert.equal(equivalent({ amount: 500, currency: 'XXX' }, 'USD', 'en'), '');
assert.equal(equivalent({ amount: 500, currency: 'EUR' }, 'EUR', 'en'), '');
assert.match(equivalent({ amount: 500, max: 750, currency: 'EUR' }, 'GBP', 'en'), /^≈ £[\d,]+ – £[\d,]+$/);
const browser = new EventTarget();
browser.localStorage = { getItem: () => 'invalid', setItem() { throw Error('Unavailable'); } };
globalThis.window = browser;
try {
  let events = 0;
  browser.addEventListener('unimatch:currency', () => events++);
  assert.equal(getDisplayCurrency(), 'USD');
  setDisplayCurrency('XXX');
  assert.equal(events, 0);
  for (const code of displayCurrencies) {
    setDisplayCurrency(code);
    const converted = convertCurrency(7500, 'USD', code);
    assert.ok(converted > 0 && Math.abs(toUsd(converted, code) - 7500) < 1e-8);
    assert.equal(getDisplayCurrency(), code);
    assert.equal(semesterSearch(7500), search.pathname + search.search);
    assert.equal(readCatalogState(search.searchParams).filters.budget, 7500);
  }
  assert.equal(events, displayCurrencies.length);
  setDisplayCurrency('GBP');
  const fact = { status: 'current_verified', value: { amount: 10000, currency: 'PLN', period: 'semester' } };
  assert.match(describePublicFact(fact, 'en', 'tuition').value, /^£[\d,]+ \/ semester \(10,000 PLN\)$/);
  assert.equal(describePublicFact(fact, 'en', 'tuition', { originalTuition: true }).value, '10,000 PLN / semester');
} finally {
  delete globalThis.window;
}
console.log('First-year costs and display currency checks passed');
