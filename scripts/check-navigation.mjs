import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const dist = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../dist');
const origin = 'https://getunimatch.app';
const decode = value => value.replace(/&amp;/gi, '&').replace(/&quot;/gi, '"')
  .replace(/&#39;|&apos;/gi, "'").replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)));
const normalize = pathname => pathname.replace(/\/index\.html$|\.html$/i, '').replace(/\/$/, '') || '/';
const sitemap = await readFile(path.join(dist, 'sitemap.xml'), 'utf8');
const routes = new Set([...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)]
  .map(([, loc]) => normalize(new URL(decode(loc)).pathname)));
if (!routes.size) throw new Error('Empty sitemap');

const pages = new Map();
for (const route of routes) {
  const file = route === '/' ? 'index.html' : route.slice(1) + '.html';
  const html = (await readFile(path.join(dist, file), 'utf8'))
    .replace(/<!--[\s\S]*?-->|<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, '');
  const anchors = new Set([...html.matchAll(/\s(?:id|name)\s*=\s*["']([^"']+)["']/gi)].map(([, id]) => decode(id)));
  pages.set(route, { html, anchors, links: new Set() });
}

const errors = new Set();
const discovery = /^\/(?:ru\/|uz\/)?(?:Search|guides|countries|universities|study)(?:\/|$)/;
for (const [route, page] of pages) {
  for (const [, raw] of page.html.matchAll(/<a\b[^>]*?\shref\s*=\s*["']([^"']*)["'][^>]*>/gi)) {
    let url;
    try { url = new URL(decode(raw), origin + route); } catch { continue; }
    if (url.origin !== origin) continue;
    const target = normalize(url.pathname);
    if (!pages.has(target)) {
      if (discovery.test(target) && !/\.[a-z0-9]+$/i.test(target)) errors.add(`${route} -> ${raw} (missing page)`);
      continue;
    }
    page.links.add(target);
    if (url.hash) {
      let fragment;
      try { fragment = decodeURIComponent(url.hash.slice(1)); } catch { fragment = url.hash.slice(1); }
      if (!pages.get(target).anchors.has(fragment) && fragment.toLowerCase() !== 'top') {
        errors.add(`${route} -> ${raw} (missing fragment)`);
      }
    }
  }
}

for (const start of ['/', '/Search', '/ru/Search', '/uz/Search']) {
  if (!pages.has(start)) throw new Error(`Missing start route ${start}`);
  const costs = start === '/ru/Search' ? '/ru/guides/skolko-stoit-uchitsya-za-rubezhom' : '/guides/study-abroad-costs';
  for (const target of ['/countries', '/study', '/guides', '/universities', '/countries/poland', costs]) {
    if (pages.has(target) && !pages.get(start).links.has(target)) errors.add(`${start} needs a direct link to ${target}`);
  }
  if (pages.has(costs) && !pages.get(start).html.includes(`href="${costs}#calculator"`)) {
    errors.add(`${start} needs a direct calculator link`);
  }
  const distances = new Map([[start, 0]]);
  const queue = [start];
  for (const route of queue) {
    for (const target of pages.get(route).links) {
      if (!distances.has(target)) {
        distances.set(target, distances.get(route) + 1);
        queue.push(target);
      }
    }
  }
  const unreachable = [...routes].filter(route => !distances.has(route));
  console.log(`${start}: ${distances.size}/${routes.size} reachable; max clicks ${Math.max(...distances.values())}`);
  for (const route of unreachable) console.error(`Unreachable from ${start}: ${route}`);
  if (unreachable.length) process.exitCode = 1;
}
for (const error of errors) console.error(error);
if (errors.size) process.exitCode = 1;
