import assert from 'node:assert/strict';
import { calculateFirstYear, presets, semesterSearch } from '../src/lib/firstYearCosts.js';
import { readCatalogState } from '../src/lib/catalogState.js';
for (const value of [NaN, 0, -1, 1.5, Infinity]) assert.equal(semesterSearch(value), null);
const search = new URL(semesterSearch(7500), 'https://getunimatch.app');
assert.equal(readCatalogState(search.searchParams).filters.budget, 7500);
assert.deepEqual(JSON.parse(search.searchParams.get('filters')), {
  country: 'Poland', degree: 'Bachelor', budget: 7500, budgetCurrency: 'USD',
});
import { toUsd } from '../src/lib/tuitionCurrency.js';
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
console.log('First-year costs checks passed');
