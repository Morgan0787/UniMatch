import assert from 'node:assert/strict';
import { isProductEvent, recordVisit, trackProductEvent } from '../src/lib/productEvents.js';

const storage = () => {
  const values = new Map();
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) };
};
for (const name of ['article_catalog', 'survey_start', 'survey_complete', 'program_open', 'compare_add', 'compare_open', 'favorite_saved', 'university_outbound', 'repeat_visit']) assert.ok(isProductEvent(name));
assert.equal(isProductEvent('student@example.com'), false);
assert.doesNotThrow(() => trackProductEvent('student@example.com'));
const local = storage(), first = storage(), second = storage();
assert.equal(recordVisit(first, local), false);
assert.equal(recordVisit(first, local), false);
assert.equal(recordVisit(second, local), true);
assert.equal(recordVisit(second, local), false);
console.log('Product event allowlist and repeat visit checks passed.');
