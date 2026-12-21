import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { INDEXNOW_KEY, MANIFEST_PATH, fingerprintPage, parseManifest, changedUrls, syncIndexNow } from './indexnow.mjs';
import { SITE_URL } from '../src/lib/siteUrl.js';

const read = path => readFile(new URL(`../dist/${path}`, import.meta.url), 'utf8');
const manifest = parseManifest(JSON.parse(await read(MANIFEST_PATH.slice(1))));
const sitemap = await read('sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.deepEqual(Object.keys(manifest.urls).sort(), urls.sort());
assert.equal((await read(`${INDEXNOW_KEY}.txt`)).trim(), INDEXNOW_KEY);
for (const url of urls) {
  const pathname = new URL(url).pathname;
  const html = await read(pathname === '/' ? 'index.html' : pathname.slice(1) + '.html');
  assert.equal(manifest.urls[url], fingerprintPage(html), url);
}

const home = `${SITE_URL}/`;
const search = `${SITE_URL}/Search`;
const removed = `${SITE_URL}/guides/old-test`;
const added = `${SITE_URL}/guides/new-test`;
const previous = { version: 1, urls: { [home]: 'a'.repeat(64), [search]: 'b'.repeat(64), [removed]: 'c'.repeat(64) } };
const current = { version: 1, urls: { [home]: 'd'.repeat(64), [search]: 'b'.repeat(64), [added]: 'e'.repeat(64) } };
const expected = [home, added, removed].sort();
assert.deepEqual(changedUrls(null, current), []);
assert.deepEqual(changedUrls(current, current), []);
assert.deepEqual(changedUrls(previous, current), expected);
assert.throws(() => parseManifest({ version: 1, urls: { ...current.urls, 'https://example.org/': 'a'.repeat(64) } }));
const html = '<!-- seo:start --><title>Test</title><!-- seo:end --><body><main>Published</main><script type="module" src="/test-12.js"></script></body>';
assert.equal(fingerprintPage(html), fingerprintPage(html.replace('test-12.js', 'test-99.js')));
assert.notEqual(fingerprintPage(html), fingerprintPage(html.replace('Published', 'Changed')));

const submissions = [];
let responseStatus = 200;
let publishedKey = INDEXNOW_KEY;
let currentSitemap = Object.keys(current.urls).map(url => `<loc>${url}</loc>`).join('');
const mockFetch = async (url, options) => {
  if (url === `${SITE_URL}${MANIFEST_PATH}`) return new Response(JSON.stringify(current));
  if (url === `${SITE_URL}/sitemap.xml`) return new Response(currentSitemap);
  if (url === `${SITE_URL}/${INDEXNOW_KEY}.txt`) return new Response(publishedKey);
  assert.equal(url, 'https://yandex.com/indexnow');
  assert.equal(options.method, 'POST');
  submissions.push(JSON.parse(options.body));
  return new Response(null, { status: responseStatus });
};
assert.deepEqual(await syncIndexNow(null, mockFetch), current);
assert.deepEqual(await syncIndexNow(current, mockFetch), current);
assert.equal(submissions.length, 0);
assert.deepEqual(await syncIndexNow(previous, mockFetch), current);
assert.deepEqual(submissions[0], { host: 'getunimatch.app', key: INDEXNOW_KEY, keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`, urlList: expected });
responseStatus = 202;
assert.deepEqual(await syncIndexNow(previous, mockFetch), current);
responseStatus = 429;
await assert.rejects(syncIndexNow(previous, mockFetch), /HTTP 429/);
publishedKey = 'invalid';
await assert.rejects(syncIndexNow(previous, mockFetch), /key does not match/);
publishedKey = INDEXNOW_KEY;
currentSitemap += `<loc>${removed}</loc>`;
await assert.rejects(syncIndexNow(previous, mockFetch), /manifest differ/);
assert.equal(submissions.length, 3);

console.log(`IndexNow checks passed: ${urls.length} sitemap fingerprints, baseline, changed/removed URLs and failed notification.`);
