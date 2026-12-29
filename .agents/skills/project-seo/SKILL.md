---
name: project-seo
description: Compact SEO/GEO playbook and engineering rules for UniMatch (getunimatch.app). Use for any task involving metadata, JSON-LD, sitemap, robots.txt, redirects, URL slugs, internal linking, programmatic SEO, thin content, or AI-search citability without reading the full playbook.
---

# UniMatch SEO & GEO Skill

Используй этот скилл для любой задачи по SEO, GEO, метатегам, JSON-LD, редиректам, слагам и структуре страниц в `UniMatch` (`https://getunimatch.app`).
Не читай целиком `unimatch_seo_geo_playbook_2026.md` (832 строки): открывай только 1–2 нужных файла из `references/` по таблице ниже.

## Реальный стек

- **Frontend:** React 18.2 + Vite 6.1 + `react-router-dom` 7.18 + Tailwind CSS.
- **Data:** Supabase (`@supabase/supabase-js`), курируемый каталог `public` с фильтром `isCurrentVerified`.
- **SSG / SEO build:** собственный Vite-плагин `scripts/seo-plugin.mjs` (`renderToStaticMarkup`), проекция каталога `scripts/seo-catalog.mjs`, шаблоны страниц `scripts/seo-pages.mjs`, проверки `scripts/check-seo.mjs` и `scripts/check-navigation.mjs`.
- **Метатеги и схема:** `src/lib/seo.js`, `src/lib/RouteSeo.jsx`.
- **Хостинг и роутинг:** Vercel (`vercel.json` — `cleanUrls: true`, `trailingSlash: false`, `redirects`, `rewrites`, `headers`, enforced CSP и HSTS).
- **Индексирование:** `public/robots.txt`, генерируемый `sitemap.xml`, `404.html`, `seo/private.html`, IndexNow-манифест.

## Жёсткие правила

1. **Не мигрировать на `vite-react-ssg` (и Next.js / SSR).** Свой SSG в `scripts/seo-plugin.mjs` уже отдаёт статический HTML без лишнего JS на гайдах, хабах стран и `/study/*`.
2. **Не удалять и не переименовывать `oc90-*` без 308-редиректа.** Все 4 клика по карточкам вузов за 51 день пришли на `oc90-*`. Внутренний `institutionId` в Supabase сохраняется, публичный адрес переносится в `seo_slug` с таблицей `slug_redirects` и постоянным 308-редиректом.
3. **Не трогать `.env` и ключи Supabase.** Не выводить, не логировать и не коммитить секреты, токены или service-role ключи.
4. **Не ломать Quality Gate.** Не открывать в индекс пустые/непроверенные карточки и фильтры ради количества страниц.
5. **Обязательная проверка после правок SEO/роутов/шаблонов:**
   ```bash
   npm run build && npm run check:seo
   ```
   При изменении публичной навигации дополнительно запускать `npm run check:navigation`.

## Какой файл из `references/` открывать

| Задача | Файл |
| :--- | :--- |
| Сверка текущих багов, приоритетов и базовых цифр GSC / Ahrefs / Bing | `references/known-issues.md` |
| `seo-plugin.mjs`, `seo-catalog.mjs`, `vercel.json`, `<lastmod>`, `robots.txt`, canonical, `hreflang` | `references/technical.md` |
| Лимиты Title/Description, `alt`, JSON-LD (`Organization`, `BreadcrumbList`, `CollegeOrUniversity`, `EducationalOccupationalProgram`, `FAQPage`) | `references/metadata-schema.md` |
| Регистр URL, миграция `oc90-*` → `seo_slug`, 308-редиректы, перелинковка, уборка `/Search?filters=...` и `/University?id=...` | `references/linking-urls.md` |
| Шаблон карточки вуза и гайдов, защита от thin content (Quality Gate), разделение интентов | `references/content-structure.md` |
| Answer-First, таблицы для AI Overviews/LLM, закрепление бренда `UniMatch (getunimatch.app)`, локали EN/RU/UZ | `references/geo-eeat.md` |
| Чек-лист перед PR и релизом (`build`, `check:seo`, Rich Results Test, `curl -I`) | `references/checklists.md` |

## Рабочий порядок

1. Прочитай только один нужный файл из `references/` (максимум два при смежной задаче).
2. Перед правками проверь реальный код (`src/lib/seo.js`, `scripts/seo-plugin.mjs`, `scripts/seo-catalog.mjs`, `vercel.json`).
3. Не выдумывай метрики и не дублируй исторические данные как текущие без даты среза.
4. В конце прогони `npm run build && npm run check:seo` и зафиксируй результат (и что не проверено в проде/GSC).
5. Если по задаче нужен глубокий исторический разбор — открывай только нужную часть `unimatch_seo_geo_playbook_2026.md` по заголовкам, а не весь файл.
