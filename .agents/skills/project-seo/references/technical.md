# Техническая архитектура SEO

Реальный стек: React 18 + Vite 6 + Supabase + собственный SSG (`scripts/seo-plugin.mjs`). Миграция на `vite-react-ssg` или Next.js **не нужна**.

## `scripts/seo-plugin.mjs` (единый Vite-плагин)

- В `buildStart` загружает `loadDiscoveryData(env)` и `loadSeoCatalogPreview(env)`.
- В `generateBundle` рендерит статический HTML в `<div id="root">` через `renderToStaticMarkup`.
- **Гайды, страны, предметные хабы (`standalone && !interactive`):** вырезает `<script type="module">` и `modulepreload`. Подключает только лёгкие чанки (`staticTelemetry.js`, `firstYearCosts.js`, `destinationFilters.js`). AI-боты получают чистый HTML без JS-зависимости.
- **Карточки вузов (`interactive = Boolean(page.universityId)`):** сохраняет module-скрипты и инжектит `<script id="unimatch-public-profile" type="application/json">`.
- **Базовые роуты (`/`, `/Search`, `/ru/Search`, `/uz/Search`, `/AdmissionsSurvey`):** отдаёт `#public-entry` с превью-карточками и `preconnect` к Supabase. На `/Search` для скрытия preview-карточек под фильтрами подключён внешний `/catalog-filter.js` (совместимость с CSP `script-src 'self'`).
- **Генерирует:** `sitemap.xml`, `404.html`, `seo/private.html`, `assets/catalog-preview.json`, IndexNow-манифест.

## `sitemap.xml` и `<lastmod>`

Сейчас функция `sitemap(paths)` в `scripts/seo-plugin.mjs` пишет только `<url><loc>...</loc></url>`.
При доработке передавай реальную дату проверки/обновления (`checkedAt` / `updatedAt`) в формате `YYYY-MM-DD`:

```js
function sitemap(entries) {
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${
    entries.map(({ path, lastmod }) =>
      `  <url><loc>${escape(SITE_URL + path)}</loc>${lastmod ? `<lastmod>${escape(lastmod.slice(0, 10))}</lastmod>` : ''}</url>`
    ).join('\n')
  }\n</urlset>\n`;
}
```

## `scripts/seo-catalog.mjs`

- Пропускает в публичный каталог только проверенные факты (`isCurrentVerified`: `status === 'current_verified'`, `applicability === 'confirmed'`, непустой `sourceIds`).
- Не отключать и не ослаблять проверку URL (`safeHttpsUrl`) и фильтр `isCurrentVerified`.
- Сейчас на строке `slug: institution.institutionId` внутренний ID (`oc90-*`) попадает напрямую в URL. Для миграции использовать `institution.seoSlug || institution.institutionId` (подробно в `references/linking-urls.md`).
- Регулярно проверять внешние ссылки источников в Supabase (в Ahrefs 75 внешних 4XX, 60 3XX, 4 timeout).

## `vercel.json`

- `cleanUrls: true`, `trailingSlash: false`.
- **Редиректы хостов:** `uniiversities.vercel.app` и `www.getunimatch.app` → `https://getunimatch.app/:path*` (`permanent: true`). Проверить, чтобы `http://www.` сразу шёл на `https://getunimatch.app/` без промежуточного 308.
- **Текущая проблема редиректов:** сейчас `/search → /Search`, `/ru → /ru/Search`, `/uz → /uz/Search`, `/admissions-survey → /AdmissionsSurvey` уводят URL в PascalCase и склеивают локали с поиском. Разворачивать в нижний регистр можно **только синхронно** с обновлением маршрутов в `scripts/seo-plugin.mjs`, `src/lib/seo.js` и внутренних ссылок.
- **Private rewrites:** `University|Login|Profile|Recommendations|AdminDataQuality|AdminFeedback|EssayChecker` → `/seo/private` (`noindex, follow`).
- **CSP:** действует `script-src 'self'`. Не добавлять новые inline-скрипты исполнения JS (для `application/ld+json` и `application/json` это данные, не исполняемый скрипт).

## `public/robots.txt`

Сейчас файл содержит:
```txt
User-agent: *
Allow: /

Sitemap: https://getunimatch.app/sitemap.xml
```
Не блокировать `Googlebot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`, `ChatGPT-User`, `Claude-User`, `Applebot`. `llms.txt` не обязателен (Google Search его не использует).

## Canonical и `hreflang` (EN / RU / UZ)

- **Единственный self-referencing `<link rel="canonical">`** в сыром HTML и в DOM после гидрации — расхождение между ними создаёт ошибки выбора канонического адреса.
- **Двусторонний `hreflang`:** для каждой переведённой пары/тройки (`en`, `ru`, `uz`) отдавать взаимные теги `<link rel="alternate" hreflang="...">` + `x-default` на EN-версию.
- Текущая точка правды для генерации метатегов и `alternates` — `src/lib/seo.js` (`getSeo`).
