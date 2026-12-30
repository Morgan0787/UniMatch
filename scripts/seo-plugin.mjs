import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { loadEnv } from 'vite';
import { getSeo, PUBLIC_PATHS, PRIVATE_PATHS, SITE_URL } from '../src/lib/seo.js';
import { getUniversityPhoto } from '../src/lib/admissions/presentation.js';
import { catalogContent, catalogLanguage, catalogPath, CATALOG_LANGUAGES, DiscoveryContent, PublicEntryContent } from '../src/lib/discoveryContent.js';
import { buildAppFallback, buildDiscoveryPages } from './seo-pages.mjs';
import { loadSeoCatalogPreview, loadDiscoveryData, publicCatalogEnabled } from './seo-catalog.mjs';
import { assertProtectedSeoPaths } from './seo-route-protection.mjs';
import { DestinationPage } from './destination-page.mjs';
import { fingerprintPage, MANIFEST_PATH } from './indexnow.mjs';

const escape = value => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const scriptJson = value => JSON.stringify(value).replaceAll('<', '\\u003c');
const virtualLinks = 'virtual:seo-discovery-links';
const basePaths = [...PUBLIC_PATHS, ...CATALOG_LANGUAGES.filter(lang => lang !== 'en').map(catalogPath)];

export function renderSeo(pathname, page) {
  const seo = getSeo(pathname, 'en', page);
  const title = escape(seo.title);
  const description = escape(seo.description);
  return `<!-- seo:start -->
    <title>${title}</title>
    <meta name="description" content="${description}" />
    <meta name="robots" content="${seo.robots}" />
    ${seo.canonical ? `<link rel="canonical" href="${escape(seo.canonical)}" />
    <meta property="og:url" content="${escape(seo.canonical)}" />` : ''}
    ${Object.entries(seo.alternates).map(([language, path]) =>
      `<link rel="alternate" hreflang="${language}" href="${escape(SITE_URL + path)}" />`).join('\n    ')}
    <meta property="og:type" content="${seo.type}" />
    <meta property="og:site_name" content="UniMatch" />
    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${seo.image}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="UniMatch — Find your university abroad" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${seo.image}" />
    ${seo.schema ? `<script id="route-schema" type="application/ld+json">${scriptJson(seo.schema)}</script>` : ''}
    <!-- seo:end -->`;
}

function withSeo(html, path, page) {
  const marker = /<!-- seo:start -->[\s\S]*?<!-- seo:end -->/;
  if (!marker.test(html)) throw new Error('Missing SEO template marker');
  return html.replace(marker, () => renderSeo(path, page))
    .replace('<html lang="en">', `<html lang="${getSeo(path, 'en', page).language}">`);
}

function withContent(html, page, { standalone = false, interactive = false, previewRows = [], publicPaths = [] } = {}) {
  const root = '<div id="root"></div>';
  if (!html.includes(root)) throw new Error('Missing app root in SEO template');
  const content = renderToStaticMarkup(
    standalone
      ? createElement(page.destination || page.destinations ? DestinationPage : DiscoveryContent, { page, standalone: true, publicPaths })
      : createElement(PublicEntryContent, { page, previewRows, publicPaths }),
  );
  // Keep the initial document navigable while a public app route is starting.
  const markup = standalone ? `<div id="root">${content}</div>`
    : `<div id="public-entry">${content}</div>\n    ${root}`;
  let output = html.replace(root, () => markup);
  if (standalone && !interactive) {
    output = output.replace(/<script\b[^>]*\btype="module"[^>]*><\/script>/g, '')
      .replace(/<link\b[^>]*\brel="modulepreload"[^>]*>/g, '');
  }
  if (interactive) {
    output = output.replace('</body>', () =>
      `<script id="unimatch-public-profile" type="application/json">${scriptJson(page)}</script>\n  </body>`);
  }
  return output;
}

function sitemapDate(value) {
  if (typeof value !== 'string') return null;
  const date = value.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return null;
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date ? date : null;
}

function sitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries
    .map(entry => {
      const lastmod = sitemapDate(entry.lastmod);
      return `  <url><loc>${escape(SITE_URL + entry.path)}</loc>${lastmod ? `<lastmod>${escape(lastmod)}</lastmod>` : ''}</url>`;
    }).join('\n')}\n</urlset>\n`;
}

// Vite's default preview applies the SPA fallback to unknown routes. Match the
// static files and explicit app rewrites instead, so local HTTP checks see 404.
function usePreviewRoutes(server) {
  const out = resolve(server.config.root, server.config.build.outDir);
  server.middlewares.use(async (request, response, next) => {
    if (!['GET', 'HEAD'].includes(request.method)) return next();
    const [pathname, query = ''] = request.url.split(/\?(.*)/s, 2);
    const validPath = /^\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-]*(?:\.html)?\/?$/.test(pathname);
    if (!validPath && !/^\/(?:universities|countries|study|guides|(?:ru|uz)\/guides)\//.test(pathname)) return next();
    let path = pathname.replace(/\/+$/, '') || '/';
    const localeRedirects = {
      '/home': '/',
      '/en': '/',
      '/en/search': '/Search',
      '/search': '/Search',
      '/ru': '/ru/Search',
      '/ru/search': '/ru/Search',
      '/uz': '/uz/Search',
      '/uz/search': '/uz/Search',
      '/admissions-survey': '/AdmissionsSurvey',
      '/admissionssurvey': '/AdmissionsSurvey',
    };
    const clean = path.endsWith('.html') ? (path.slice(0, -5) || '/') : path;
    const mapped = validPath ? localeRedirects[clean.toLowerCase()] : null;
    const target = mapped && clean !== mapped ? mapped : (path !== pathname || path.endsWith('.html')) ? clean : null;
    if (validPath && target) {
      response.writeHead(308, { Location: target + (query ? `?${query}` : '') });
      response.end();
      return;
    }
    const file = !validPath ? '404.html' : path === '/' ? 'index.html' : PRIVATE_PATHS.includes(path) ? 'seo/private.html' : `${path.slice(1)}.html`;
    try {
      const result = await readFile(resolve(out, file));
      response.writeHead(file === '404.html' ? 404 : 200, { 'Content-Type': 'text/html; charset=utf-8' });
      response.end(request.method === 'HEAD' ? undefined : result);
    } catch (error) {
      if (error.code !== 'ENOENT') return next(error);
      try {
        const result = await readFile(resolve(out, '404.html'));
        response.writeHead(404, { 'Content-Type': 'text/html; charset=utf-8' });
        response.end(request.method === 'HEAD' ? undefined : result);
      } catch (missing) { next(missing); }
    }
  });
}

export default function seoPlugin() {
  let config;
  let discovery = buildDiscoveryPages([]);
  let publicPaths = [...basePaths, ...discovery.pages.map(page => page.path)];
  let telemetryEntry;
  let destinationEntry;
  let destinationStyles;
  let calculatorEntry;
  let catalogPreview = null;
  let supabaseOrigin = null;
  return {
    name: 'unimatch-seo',
    enforce: 'post',
    configResolved(resolved) { config = resolved; },
    async buildStart() {
      if (config.command === 'build' && !config.build.ssr) {
        const env = { ...loadEnv(config.mode, config.envDir, ['VITE_', 'SEO_']), ...process.env };
        try {
          const parsedUrl = env.VITE_SUPABASE_URL ? new URL(env.VITE_SUPABASE_URL) : null;
          supabaseOrigin = parsedUrl?.protocol === 'https:' ? parsedUrl.origin : null;
        } catch { supabaseOrigin = null; }
        const [{ institutions, yearExamples }, preview] = await Promise.all([
          loadDiscoveryData(env),
          loadSeoCatalogPreview(env).catch(() => null),
        ]);
        discovery = buildDiscoveryPages(institutions, undefined, yearExamples);
        publicPaths = [...basePaths, ...discovery.pages.map(page => page.path)];
        if (publicCatalogEnabled(env)) assertProtectedSeoPaths(publicPaths);
        catalogPreview = preview;
        destinationEntry = this.emitFile({ type: 'chunk', id: resolve(config.root, 'src/lib/destinationFilters.js') });
        destinationStyles = this.emitFile({ type: 'asset', name: 'destinations.css',
          source: await readFile(resolve(config.root, 'src/destinations.css'), 'utf8') });
        calculatorEntry = this.emitFile({ type: 'chunk', id: resolve(config.root, 'src/lib/firstYearCosts.js') });
        telemetryEntry = this.emitFile({ type: 'chunk', id: resolve(config.root, 'src/lib/staticTelemetry.js') });
      }
    },
    resolveId(id) { return id === virtualLinks ? `\0${id}` : null; },
    load(id) {
      if (id !== `\0${virtualLinks}`) return null;
      return `export default ${JSON.stringify(discovery.catalogLinks)}; export const publicPaths = ${JSON.stringify(publicPaths)};`;
    },
    transformIndexHtml: html => withSeo(html, '/'),
    configurePreviewServer: usePreviewRoutes,
    generateBundle(_options, bundle) {
      if (config.build.ssr) return;
      const entry = bundle['index.html'];
      if (!entry || entry.type !== 'asset') throw new Error('Missing built index.html');
      const html = String(entry.source);
      const telemetryScript = `<script type="module" src="/${escape(this.getFileName(telemetryEntry))}"></script>`;
      const calculatorScript = `<script type="module" src="/${escape(this.getFileName(calculatorEntry))}"></script>`;
      const emit = (fileName, source) => this.emitFile({ type: 'asset', fileName, source });
      const fingerprints = {};
      const emitPublicPage = (path, output) => {
        fingerprints[SITE_URL + path] = fingerprintPage(output);
        if (path === '/') entry.source = output;
        else emit(`${path.slice(1)}.html`, output);
      };
      if (catalogPreview) emit('assets/catalog-preview.json', JSON.stringify(catalogPreview));
      const preloadChunk = (targetHtml, chunkName) => {
        const chunk = Object.values(bundle).find(file => file.type === 'chunk' && file.name === chunkName);
        return chunk
          ? targetHtml.replace('</head>', `  <link rel="modulepreload" crossorigin href="/${escape(chunk.fileName)}" />\n  </head>`)
          : targetHtml;
      };
      const withPreconnect = targetHtml => (supabaseOrigin
        ? targetHtml.replace('<head>', `<head>\n    <link rel="preconnect" href="${escape(supabaseOrigin)}" crossorigin />`)
        : targetHtml);
      const universityPathById = new Map(
        discovery.pages.filter(page => page.universityId).map(page => [page.universityId, page.path]),
      );
      const firstPhotoRow = catalogPreview?.rows.find(row => getUniversityPhoto(row));
      const previewRows = (catalogPreview?.rows || []).flatMap(row => {
        const href = universityPathById.get(row.id);
        const photo = row === firstPhotoRow ? getUniversityPhoto(row) : null;
        return href ? [{ name: row.name, country: row.country, city: row.city, href, photo }] : [];
      });

      const homeHtml = preloadChunk(html, 'Home');
      emitPublicPage('/', withContent(homeHtml, buildAppFallback('/', discovery.catalogLinks), { publicPaths }));
      for (const path of basePaths.filter(path => path !== '/')) {
        const language = catalogLanguage(path);
        const isSearch = Boolean(language || path === '/Search');
        let output = withPreconnect(withSeo(html, path));
        output = preloadChunk(output, isSearch ? 'Search' : 'AdmissionsSurvey');
        const basePage = language ? catalogContent(language, discovery.catalogLinks) : buildAppFallback(path, discovery.catalogLinks);
        const localeGuides = language && language !== 'en'
          ? discovery.pages.filter(p => p.path.startsWith(`/${language}/guides/`)).map(g => ({ href: g.path, label: g.heading }))
          : [];
        const page = localeGuides.length
          ? { ...basePage, actions: [...(basePage.actions || []), ...localeGuides] }
          : basePage;
        output = withContent(output, page, { previewRows: isSearch ? previewRows : [], publicPaths });
        if (catalogPreview && isSearch) {
          // Avoid flashing unrelated static cards before React applies URL filters.
          output = output.replace('</head>', `<script src="/catalog-filter.js"></script>
    <style>.catalog-filtered .entry-preview-grid{display:none}</style>
  </head>`);
          output = output.replace('</body>', () =>
            `<script id="unimatch-catalog-preview" type="application/json">${scriptJson(catalogPreview)}</script>\n  </body>`);
        }
        emitPublicPage(path, output);
      }
      for (const page of discovery.pages) {
        const interactive = Boolean(page.universityId);
        let output = withContent(withSeo(html, page.path, page), page, { standalone: true, interactive, publicPaths });
        if (page.destination || page.destinations) {
          output = output.replace('</head>', `<link rel="stylesheet" href="/${this.getFileName(destinationStyles)}" /></head>`);
          if (page.destinations) output = output.replace('</body>', `<script type="module" src="/${this.getFileName(destinationEntry)}"></script></body>`);
        }
        const isCalculator = ['/guides/study-abroad-costs', '/ru/guides/skolko-stoit-uchitsya-za-rubezhom'].includes(page.path);
        const scripts = isCalculator || page.sections.some(section => section.semester) ? calculatorScript : '';
        emitPublicPage(page.path, interactive ? output : output.replace('</body>', `${telemetryScript}\n${scripts}\n  </body>`));
      }
      emit('seo/private.html', withSeo(html, '/Login'));
      emit('404.html', withContent(withSeo(html, '/not-found'), {
        heading: 'Page not found', intro: 'This page may have moved or is no longer available.',
        sections: [], actions: [{ href: '/Search', label: 'Explore universities' }],
      }, { standalone: true, publicPaths }));
      emit('sitemap.xml', sitemap(publicPaths.map(path => ({
        path, lastmod: discovery.pages.find(page => page.path === path)?.lastmod,
      }))));
      emit(MANIFEST_PATH.slice(1), JSON.stringify({ version: 1, urls: fingerprints }) + '\n');
    },
  };
}
