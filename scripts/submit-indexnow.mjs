import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { INDEXNOW_KEY } from './indexnow.mjs';
import { SITE_URL } from '../src/lib/siteUrl.js';

export const ENDPOINT = 'https://api.indexnow.org/indexnow';
const HOST = new URL(SITE_URL).hostname;
const KEY_LOCATION = `${SITE_URL}/${INDEXNOW_KEY}.txt`;
const MAX_URLS_PER_REQUEST = 10_000;

const USAGE = `Usage:
  node scripts/submit-indexnow.mjs [--dry-run] [--sitemap dist/sitemap.xml]
  node scripts/submit-indexnow.mjs --dry-run --file urls.txt
  node scripts/submit-indexnow.mjs --dry-run https://getunimatch.app/ https://getunimatch.app/Search
  node scripts/submit-indexnow.mjs --send [--sitemap dist/sitemap.xml]

Dry run is the default. The request is sent to ${ENDPOINT} only with --send.`;

export function parseArgs(argv) {
  const options = { send: false, dryRun: false, file: null, sitemap: 'dist/sitemap.xml', urls: [], help: false };
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index];
    if (arg === '--send') options.send = true;
    else if (arg === '--dry-run') options.dryRun = true;
    else if (arg === '--help' || arg === '-h') options.help = true;
    else if (arg === '--file' || arg === '--sitemap') {
      const value = argv[index + 1];
      if (!value || value.startsWith('-')) throw new Error(`Missing value for ${arg}`);
      options[arg.slice(2)] = value;
      index += 1;
    } else if (arg.startsWith('-')) {
      throw new Error(`Unknown option: ${arg}`);
    } else {
      options.urls.push(arg);
    }
  }
  if (options.send && options.dryRun) throw new Error('Use either --send or --dry-run, not both');
  if (options.file && options.urls.length) throw new Error('Use either --file or positional URLs, not both');
  return options;
}

export function parseSitemap(xml) {
  return [...xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/g)].map(match => match[1].trim());
}

export function normalizeUrls(values) {
  const seen = new Set();
  const urls = [];
  for (const value of values) {
    let parsed;
    try {
      parsed = new URL(value);
    } catch {
      throw new Error(`Invalid URL: ${value}`);
    }
    if (parsed.protocol !== 'https:' || parsed.origin !== SITE_URL || parsed.username || parsed.password) {
      throw new Error(`URL must be https on ${SITE_URL}: ${value}`);
    }
    if (parsed.search || parsed.hash) throw new Error(`URL must not contain a query or hash: ${value}`);
    if (!seen.has(parsed.href)) {
      seen.add(parsed.href);
      urls.push(parsed.href);
    }
  }
  if (!urls.length) throw new Error('No URLs to submit');
  return urls;
}

export function buildPayload(urlList) {
  return { host: HOST, key: INDEXNOW_KEY, keyLocation: KEY_LOCATION, urlList };
}

export async function sendIndexNow(payload, request = fetch) {
  let accepted = 0;
  for (let offset = 0; offset < payload.urlList.length; offset += MAX_URLS_PER_REQUEST) {
    const chunk = payload.urlList.slice(offset, offset + MAX_URLS_PER_REQUEST);
    const response = await request(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ ...payload, urlList: chunk }),
      redirect: 'error',
      signal: AbortSignal.timeout(30_000),
    });
    if (response.status !== 200 && response.status !== 202) {
      throw new Error(`IndexNow request failed: HTTP ${response.status}`);
    }
    accepted += chunk.length;
    console.log(`IndexNow accepted ${chunk.length} URL(s): HTTP ${response.status}.`);
  }
  return accepted;
}

async function loadUrls(options) {
  if (options.file) {
    const text = await readFile(resolve(options.file), 'utf8');
    const values = text.split(/\r?\n/).map(line => line.trim()).filter(line => line && !line.startsWith('#'));
    return { urls: values, source: options.file };
  }
  if (options.urls.length) return { urls: options.urls, source: 'arguments' };
  const text = await readFile(resolve(options.sitemap), 'utf8');
  const values = parseSitemap(text);
  if (!values.length) throw new Error(`No <loc> entries found in ${options.sitemap}`);
  return { urls: values, source: options.sitemap };
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    console.log(USAGE);
    return;
  }
  const { urls: rawUrls, source } = await loadUrls(options);
  const urlList = normalizeUrls(rawUrls);
  const payload = buildPayload(urlList);

  if (!options.send) {
    console.log(JSON.stringify({ mode: 'dry-run', source, count: urlList.length, payload }, null, 2));
    return;
  }

  console.log(`Submitting ${urlList.length} URL(s) from ${source} to ${ENDPOINT}.`);
  const accepted = await sendIndexNow(payload);
  console.log(`IndexNow accepted ${accepted} URL(s) in total.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  main().catch(error => {
    console.error(error.message);
    process.exitCode = 1;
  });
}
