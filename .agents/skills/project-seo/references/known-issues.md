# Известные проблемы и базовые метрики

Факты зафиксированы по выгрузкам **GSC (51 дн.: 3 нояб. – 23 дек. 2026 г.)**, **GSC Links/Coverage (25 дек. 2026 г.)**, **Ahrefs AWT (25 дек. 2026 г.)** и **Bing Webmaster Tools (25 дек. 2026 г.)**.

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

## Ahrefs Webmaster Tools (`25 дек. 2026 г.`)

| Метрика | Значение | Статус / причина |
| :--- | :--- | :--- |
| Health Score | **96** | 168 URL в срезе Indexability: 147 indexable, 21 non-indexable (18 canonicalized) |
| DR / Referring Domains | **DR 0 / 226 RD (+96)** | Google видит 0 внешних ссылок → 226 RD не засчитывать как реальный PR |
| Rich Results validation error | **104 страницы** | **Исправлено локально (PR #1, ждёт деплоя и перепроверки в Rich Results Test/Ahrefs).** В `Course` (`scripts/seo-pages.mjs`) добавлено обязательное поле `description`, добавлен условный `offers` (только для `current_verified` + `generalAudience`), удалён неполный `hasCourseInstance` без `courseWorkload`/`courseSchedule`. **PR #2 (локально, ждёт деплоя):** в `PostalAddress` `addressCountry` переведён на ISO 3166-1 alpha-2 для 13 стран (fallback не выдумывает код), `addressLocality` добавляется из непустого `city`. |
| `Organization` schema на `/` | **Missing / Incomplete** | **Исправлено локально (PR #1, ждёт деплоя и перепроверки в Ahrefs).** В `src/lib/seo.js` добавлены `alternateName` (`UniMatch (getunimatch.app)`, `getunimatch.app`), `description` и `sameAs: []` (реальных ссылок соцсетей пока нет — не выдумывались). |
| Внешние ошибки | **Ext 4XX: 75** (`Links to 4xx`: 134), Ext 3XX: 60, timeout: 4 | Битые официальные ссылки в источниках Supabase |
| Внутренние редиректы | **Цепочка: 1**; `Page has links to redirect`: 49; `3XX`: 3 | `http://www.getunimatch.app/` → `https://www.getunimatch.app/` → `https://getunimatch.app/`. **Проверено локально (PR #3):** в собранном `dist/` нет внутренних `href` на правила редиректов `vercel.json`; `Discovery.jsx` ведёт сразу на `/`, `universityReturnPath` канонизирует `/Home`, `/search`, `/ru/search`, `/uz/search`. Перепроверить Ahrefs после деплоя; цепочка `www` требует изменения `vercel.json` (не трогался). |
| Битые внутренние ссылки | **Links to broken page: 8** | **Проверено локально (PR #3):** аудит всех внутренних `href` в 23 HTML-файлах `dist/` против файлов и правил `vercel.json` — 0 битых и 0 редиректных на локальной сборке. После деплоя перепроверить Ahrefs; внешние/спорные ссылки не менялись. |
| Метатеги | **Title too long: 17**; Meta desc too short: 7 | Режутся в выдаче и бьют по CTR. **Исправлено локально частично (PR #2, ждёт деплоя):** 4 самых длинных Title в `src/lib/seo.js` (EN `/`, EN `/Search`, UZ `/`, UZ `/Search`) сокращены до ≤60 символов, проверка добавлена в `check:seo`. Остальные 13 Title ждут перепроверки после деплоя. |
| Depth 1 с query-параметрами | `/Search?filters={...}`, `/guides/study-abroad-costs?example=...` | Canonical верный, но ссылки тянут обход от чистых хабов `/countries/*`. **Частично исправлено локально (PR #2, ждёт деплоя):** ссылки фильтра на `/study/computer-science-in-poland` (шапка и финальное действие) получили `rel="nofollow"` без изменения UX фильтрации, проверка добавлена в `check:seo`. Остальные query-ссылки на хабах стран и в гайде не менялись. |
| AI Discoverability | **AI Score 94 / Machine readability 60** | Bot access 100, Freshness 100; просадку MR дают 104 ошибки JSON-LD и неполный `Organization` |

## Bing Webmaster Tools (`25 дек. 2026 г.`)

- Критических ошибок: **0**.
- `Title too long`: **17 страниц** (совпадает 1-в-1 с Ahrefs).
- `Alt attribute for images is missing`: **14 страниц** — **исправлено локально (PR #3, ждёт деплоя и перепроверки Bing):** осмысленные `alt` добавлены во все `<img>` в `src/` и `scripts/`, декоративные изображения получили `alt=""` + `aria-hidden="true"`, проверка добавлена в `check:seo`.

## Быстрые победы по запросам GSC

- `how much does it cost to study abroad` — **274 показа**, поз. 24,41, 0 кликов → `/guides/study-abroad-costs`.
- `how much does it cost to study abroad from uk` — **83 показа**, поз. 25,70 → блок/подстраница под UK (GBP, UK vs EU).
- `lodz university of technology tuition fees` — **19 показов**, поз. 24,32 → чистый слаг + таблица цен и дедлайнов.
- `study abroad deadline` — **15 показов**, поз. **7,33** → `/guides/study-abroad-application-timeline`.
