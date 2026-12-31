# Известные проблемы и базовые метрики

Факты зафиксированы по выгрузкам **GSC (51 дн.: 3 нояб. – 23 дек. 2026 г.)**, **GSC Links/Coverage (25 дек. 2026 г.)**, **Ahrefs AWT (25 дек. 2026 г. и Site Audit 30 дек. 2026 г.)** и **Bing Webmaster Tools (25 дек. 2026 г.)**.

## Google Search Console — сводка за 51 день

| Метрика | Значение | Комментарий |
| :--- | ---: | :--- |
| Клики / показы | **35 / 2 573** | Ноябрь: 28 / 735 (CTR 3,81%); декабрь: 7 / 1 838 (CTR 0,38%) |
| Взвешенный CTR / ср. позиция | **1,36% / 33,55** | За декабрь: 0,38% / 33,97 |
| География кликов | **UZ: 32 из 35 (91,4%)** | UK (546 показов) + USA (336 показов) = 34,3% показов, 0 кликов |
| Вид в поиске (Rich Results) | **0 строк** | Ни одного расширенного сниппета |
| Внешние ссылки (GSC) | **0** («Нет данных») | Реальный ссылочный авторитет нулевой; disavow не нужен |
| Внутренние ссылки | **694** | Перекос: `/` 155, **`/Search` 153**, **`/AdmissionsSurvey` 128**, `/universities` 117 |
| Недовес ключевых страниц | `study-abroad-costs`: **3**; `computer-science-in-poland`: **2** | При этом `/guides/study-abroad-costs` собрал 943 показа (2 клика). **Исправлено локально (PR #3, ждёт деплоя и перепроверки GSC):** чистые ссылки на `/guides/study-abroad-costs` добавлены из гайдов, профильных хабов, стран и карточек вузов; на `/study/computer-science-in-poland` — из стран/профилей Польши и гайда о стоимости. |
| Индексация (`Coverage`) | **146 в индексе** / 34 нет | Рост с 1 до 146; неиндекс упал с 107 до 34. **PR #3 (локально, ждёт деплоя):** `sitemap.xml` отдаёт `<lastmod>` только для страниц с реальной датой (`dateModified`/`checkedAt`), без сегодняшней даты-затычки. |
| `Blocked by robots.txt` | **0** | Googlebot не заблокирован |
| `noindex` (26 URL) | **2 служебных + 24 `/University?id=...`** | **Исправлено локально (PR #2, ждёт деплоя и перепроверки в GSC):** fallback-ссылка карточки (`UniversityCard.jsx`) при `publicPath === null` получила `rel="nofollow"`. В GSC один скан 16 дек. — `us-iowa-state-computer-engineering` (ID программы, а не вуза). |
| Карточки вузов (109 URL, 77 вузов) | **50 `oc90-*` vs 27 именованных** | **Все 4 клика по вузам пришли на `oc90-*`** (`oc90-035` [2], `oc90-032` [1], `oc90-063` [1]) |
| Брендовая коллизия `unimore` | **51 показ, поз. 8,73, 0 кликов** | Чужой бренд (Modena & Reggio Emilia); не оптимизировать главную под него |

## Ahrefs Webmaster Tools (25 и 30 дек. 2026 г.)

| Метрика | Значение | Статус / причина |
| :--- | :--- | :--- |
| Health Score | **96** | 168 URL в срезе Indexability: 147 indexable, 21 non-indexable (18 canonicalized) |
| DR / Referring Domains | **DR 0 / 226 RD (+96)** | Google видит 0 внешних ссылок → 226 RD не засчитывать как реальный PR |
| Rich Results validation error | **0** (30 дек.; было **104** 25 дек.) | Исправлено на проде: в `Course` (`scripts/seo-pages.mjs`) есть обязательный `description`, условный `offers` только для `current_verified` + `generalAudience`, неполный `hasCourseInstance` удалён. В `PostalAddress` `addressCountry` — ISO 3166-1 alpha-2 (PR #2), `addressLocality` из непустого `city`. |
| `Organization` schema на `/` | **0** (30 дек.; было **1** 25 дек.) | Исправлено на проде: добавлены `alternateName` (`UniMatch (getunimatch.app)`, `getunimatch.app`), `description`, `sameAs: []` (реальных соцсетей не выдумывали). |
| Внешние ошибки | **Ext 4XX: 75** (`Links to 4xx`: 134), Ext 3XX: 60, timeout: 4 | Битые официальные ссылки в источниках Supabase. **Аудит 30 дек.:** 8 страниц с внешними битыми ссылками (0 внутренних; 15 внешних: 10×404 и 5×403). 403 (`uek.krakow.pl`, `agh.edu.pl`, `onlineservices.polimi.it`, `unitn.it`) не трогали — возможна защита от бота. 2 ссылки исправлены локально в JSON/markdown (WUT ESKS, Lazarski); остальные требуют обновления источников в Supabase. **PR #5 (31 дек., локально, прод-Supabase не менялся, SQL не применён):** подготовлены `scripts/seo-external-404-fixes.md` и `.sql` — 9 замен подтверждены `200 OK` (ESKS, PoliMi, UJ, Padua, Montpellier, Grenoble ×2, Trento, Lazarski), 1 `NEEDS_MANUAL_CHECK` (`drugidom.pwr.edu.pl` — таймаут в `curl` и Chrome). 403-хосты проверены в Chrome: `uek.krakow.pl` (`301 → 200`), `agh.edu.pl` (`200`), `onlineservices.polimi.it` (`202` challenge → `200`), корень `unitn.it` (challenge → `200`) открываются у живого пользователя; не удалялись. При этом старый deep-link `unitn.it/en/study/tuition-fees-and-scholarships` в Chrome — реальный `404`, включён в замену на `unitn.it/en/study/fees-scholarships-accommodation` (Chrome `200`). **Pre-check Supabase (31.12.2026, только `SELECT`):** каждый из 10 URL найден ровно в 1 строке — 8 совпадений в 7 строках `public.universities` (PoliMi, UJ, Padua, Montpellier, Grenoble ×2, Trento, Lazarski) и 1 строка `public.study_cost_references` по WUT ESKS готовы к `UPDATE`; PWR `drugidom` — 1 строка `study_cost_references`, `NEEDS_MANUAL_CHECK` (все поддомены `pwr.edu.pl` таймаутят в Chrome/сети). `UPDATE` не выполнялся, ждём подтверждения. **Применено 31.12.2026 после подтверждения владельца:** выполнен только блок `BEGIN; ... COMMIT;` для 9 подтверждённых URL в `UniMatch4.0`. Повторный `SELECT`: все 9 старых URL — 0 строк, все 9 новых найдены (UJ — 2 строки: universities + study_cost_references), каталог `revision` изменился у всех 7 строк `public.universities`, Grenoble `website` обновлён на `www`; WUT `study_cost_references` обновлён (`old_esks=false`, `new_esks=true`, ревизия осталась 1 — обновление in-place по утверждённому SQL); PWR `drugidom` осталась на месте (`drugidom=true`, `revision=1`, `NEEDS_MANUAL_CHECK`). |
| Внутренние редиректы | **Цепочка: 1**; `Page has links to redirect`: 49; `3XX`: 3 | `http://www.getunimatch.app/` → `https://www.getunimatch.app/` → `https://getunimatch.app/`. **Проверено локально (PR #3):** в собранном `dist/` нет внутренних `href` на правила редиректов `vercel.json`; `Discovery.jsx` ведёт сразу на `/`, `universityReturnPath` канонизирует `/Home`, `/search`, `/ru/search`, `/uz/search`. **PR #5 (31 дек., локально):** в `vercel.json` уже есть постоянный host-редирект `www.getunimatch.app` → `https://getunimatch.app/:path*` (`permanent: true`), он проверяется `check:seo`; правило не менялось, конфликтов нет. Production-цепочка: `http://www` → `308` от Vercel edge на `https://www` → `308` по `vercel.json` на `https://getunimatch.app`. Первый хоп создаётся на уровне edge/домена: для схлопывания в один шаг нужно вручную в Vercel Project Settings → Domains настроить `www.getunimatch.app` как редирект на `getunimatch.app` (панель Vercel не проверена — в браузере требуется вход; настройка не менялась). |
| Битые внутренние ссылки | **8 страниц (30 дек.): 0 внутренних, 15 внешних** | **Проверено локально (PR #3):** аудит всех внутренних `href` в 23 HTML-файлах `dist/` против файлов и правил `vercel.json` — 0 битых и 0 редиректных. Внешние 404/403 — в источниках Supabase/контенте; см. «Внешние ошибки». |
| Метатеги | **Title too long: 15** (30 дек.; было 17); **Meta desc too short: 7** | **PR #4 (локально, ждёт деплоя и перепроверки Ahrefs):** шаблоны Title ограничены ≤60 символами, описания приведены к 120–158 символам на реальных данных; аудит 142 страниц по снимку каталога — 0 длинных Title и 0 коротких Description. `check:seo` проверяет длины на сборке. |
| Freshness signals | **60** (30 дек.; `Date modified missing or not updated after content change`: **6**) | **PR #4 (локально, ждёт деплоя):** `sitemap.xml` и JSON-LD `WebPage`/`Article` получают реальные даты (`dateModified`/`checkedAt`), профили, страны и `/study/*` — из `checkedAt` источников; у EN-гайда `study-abroad-costs` обновлён `dateModified` на 2026-12-30 после изменения контента в PR #3. Без массовой подстановки сегодняшней даты. |
| Depth 1 с query-параметрами | `/Search?filters={...}`, `/guides/study-abroad-costs?example=...` | Canonical верный, но ссылки тянут обход от чистых хабов `/countries/*`. **Частично исправлено локально (PR #2, ждёт деплоя):** ссылки фильтра на `/study/computer-science-in-poland` (шапка и финальное действие) получили `rel="nofollow"` без изменения UX фильтрации, проверка добавлена в `check:seo`. Остальные query-ссылки на хабах стран и в гайде не менялись. |
| AI Discoverability | **AI Score 95 / Machine readability 100** (30 дек.; было 94 / 60) | Bot access 100, Freshness 60 (см. выше); 104 ошибки JSON-LD и `Organization` закрыты на проде. |
| IndexNow | **Отправлено 31 дек. 2026** (ранее 22 изменённые страницы не отправлены, 30 дек.) | **PR #5:** добавлен `scripts/submit-indexnow.mjs` (по умолчанию `--dry-run`, `--send` — явный POST на `https://api.indexnow.org/indexnow`). Ключ `public/f7c4b62502e50a740aa42ae3d4d58f24.txt` (32 hex) проверен на проде — `200 OK`. **31.12.2026 выполнена отправка:** свежий прод-`sitemap.xml` (147 URL) скачан во временный файл вне git; dry-run увидел 147 URL; `--send` → `api.indexnow.org` вернул **HTTP 202** (147 URL принято), временный файл удалён. |

## Bing Webmaster Tools (`25 дек. 2026 г.`)

- Критических ошибок: **0**.
- `Title too long`: **17 страниц** (25 дек.; после PR #4 на 30 дек. локально 0 шаблонных Title >60; ждёт деплоя и перепроверки Bing).
- `Alt attribute for images is missing`: **14 страниц** — **исправлено (30 дек. на Ahrefs: 0; PR #3):** осмысленные `alt` добавлены во все `<img>` в `src/` и `scripts/`, декоративные изображения получили `alt=""` + `aria-hidden="true"`, проверка добавлена в `check:seo`.

## Быстрые победы по запросам GSC

- `how much does it cost to study abroad` — **274 показа**, поз. 24,41, 0 кликов → `/guides/study-abroad-costs`.
- `how much does it cost to study abroad from uk` — **83 показа**, поз. 25,70 → блок/подстраница под UK (GBP, UK vs EU).
- `lodz university of technology tuition fees` — **19 показов**, поз. 24,32 → чистый слаг + таблица цен и дедлайнов.
- `study abroad deadline` — **15 показов**, поз. **7,33** → `/guides/study-abroad-application-timeline`.
