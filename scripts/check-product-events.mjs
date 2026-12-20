import assert from 'node:assert/strict';
import { discoveryEvent, isProductEvent, recordVisit, trackProductEvent } from '../src/lib/productEvents.js';

const site = 'https://getunimatch.app';
const classify = (from, to) => discoveryEvent(new URL(from, site), new URL(to, site));
assert.ok(isProductEvent('article_profile'));
assert.equal(classify('/countries/poland', '/Search?filters=private'), 'article_catalog');
assert.equal(classify('/ru/guides/test', '/ru/Search'), 'article_catalog');
assert.equal(classify('/study/computer-science-in-poland', '/universities/oc90-035'), 'article_profile');
assert.equal(classify('/universities/oc90-035', 'https://pwr.edu.pl/'), 'university_outbound');
assert.equal(classify('/universities/oc90-035', '/guides/study-abroad-costs'), null);
assert.equal(classify('/countries/poland', 'https://example.org/Search'), null);
assert.equal(classify('/Profile', '/Search'), null);
assert.equal(classify('/universities/oc90-035', 'mailto:info@example.org'), null);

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
