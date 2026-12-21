import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { SITE_URL } from '../src/lib/siteUrl.js';

export const INDEXNOW_KEY = 'f7c4b62502e50a740aa42ae3d4d58f24';
export const MANIFEST_PATH = '/indexnow-manifest.json';
const host = new URL(SITE_URL).hostname;
const keyLocation = `${SITE_URL}/${INDEXNOW_KEY}.txt`;

// Ignore deployment-specific bundle filenames; keep the actual SEO metadata,
// initial HTML and embedded public content (including profile data).
export function fingerprintPage(html) {
  const metadata = html.match(/<!-- seo:start -->[\s\S]*?<!-- seo:end -->/)?.[0];
  const body = html.match(/<body>([\s\S]*?)<\/body>/)?.[1];
  if (!metadata || !body) throw new Error('Missing SEO metadata or page content');
  const content = body.replace(/\s*<script\b[^>]*\btype="module"[^>]*><\/script>/g, '').trim();
  return createHash('sha256').update(metadata).update('\n').update(content).digest('hex');
}

export function parseManifest(manifest) {
  if (manifest?.version !== 1 || !manifest.urls || Array.isArray(manifest.urls)
    || typeof manifest.urls !== 'object' || !Object.hasOwn(manifest.urls, `${SITE_URL}/`)) {
    throw new Error('Invalid IndexNow manifest');
  }
  for (const [url, fingerprint] of Object.entries(manifest.urls)) {
    const parsed = new URL(url);
    if (parsed.origin !== SITE_URL || parsed.href !== url || parsed.search || parsed.hash
      || parsed.username || parsed.password || typeof fingerprint !== 'string' || !/^[a-f0-9]{64}$/.test(fingerprint)) {
      throw new Error(`Invalid IndexNow manifest URL or fingerprint: ${url}`);
    }
  }
  return manifest;
}

export function changedUrls(previous, current) {
  parseManifest(current);
  if (!previous) return [];
  parseManifest(previous);
  return [...new Set([...Object.keys(previous.urls), ...Object.keys(current.urls)])]
    .filter(url => previous.urls[url] !== current.urls[url]).sort();
}

async function getText(url, request) {
  const response = await request(url, { redirect: 'error', cache: 'no-store', signal: AbortSignal.timeout(30_000) });
  if (response.status !== 200) throw new Error(`${url} returned HTTP ${response.status}`);
  return response.text();
}

export async function syncIndexNow(previous, request = fetch) {
  const [manifestText, sitemap, key] = await Promise.all([
    getText(`${SITE_URL}${MANIFEST_PATH}`, request),
    getText(`${SITE_URL}/sitemap.xml`, request),
    getText(keyLocation, request),
  ]);
  const current = parseManifest(JSON.parse(manifestText));
  const locations = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
  if (locations.length !== Object.keys(current.urls).length || new Set(locations).size !== locations.length
    || locations.some(url => !Object.hasOwn(current.urls, url))) {
    throw new Error('Published sitemap and IndexNow manifest differ; retry after deployment');
  }
  if (key.trim() !== INDEXNOW_KEY) throw new Error('Published IndexNow key does not match');

  const urls = changedUrls(previous, current);
  if (!previous) console.log(`Initialized IndexNow baseline for ${locations.length} published URLs.`);
  else if (!urls.length) console.log('No public content changes; no IndexNow request needed.');
  for (let offset = 0; offset < urls.length; offset += 10_000) {
    const urlList = urls.slice(offset, offset + 10_000);
    const response = await request('https://yandex.com/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host, key: INDEXNOW_KEY, keyLocation, urlList }),
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`IndexNow notification failed: HTTP ${response.status}`);
    }
    console.log(`IndexNow accepted ${urlList.length} URL(s): HTTP ${response.status}.`);
  }
  return current;
}

async function main() {
  const statePath = resolve(process.argv[2] || '.tmp/indexnow-state.json');
  let previous = null;
  try {
    previous = parseManifest(JSON.parse(await readFile(statePath, 'utf8')));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const current = await syncIndexNow(previous);
  // Advance the baseline only after all notifications have been accepted.
  await mkdir(dirname(statePath), { recursive: true });
  await writeFile(statePath, JSON.stringify(current) + '\n', 'utf8');
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
