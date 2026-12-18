import assert from 'node:assert/strict';
import { calculateFirstYear } from '../src/lib/firstYearCosts.js';
const values = { tuition: 8000, housing: 4000, food: 2000, transport: 500, insurance: 300, oneOff: 200, aid: 1000, aidConfirmed: true };
assert.deepEqual(calculateFirstYear(values), { subtotal: 15000, aid: 1000, net: 14000, missing: [] });
assert.equal(calculateFirstYear({ ...values, aidConfirmed: false }).net, 15000);
assert.deepEqual(calculateFirstYear({ ...values, housing: '', food: 0 }).missing, ['housing']);
assert.equal(calculateFirstYear({ ...values, aid: 20000 }).net, 0);
assert.deepEqual(calculateFirstYear({ ...values, transport: -1 }).missing, ['transport']);
console.log('First-year costs checks passed');
