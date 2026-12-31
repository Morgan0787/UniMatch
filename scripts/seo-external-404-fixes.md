# Внешние 404 в официальных источниках — план замен (PR #5)

Статус: **SQL применён в прод-Supabase `UniMatch4.0` 31.12.2026 по подтверждению владельца: 9 подтверждённых замен URL; `drugidom.pwr.edu.pl` (PWR) не тронут.** Первоначальная проверка URL выполнена 31.12.2026 через `curl.exe` (с браузерным User-Agent, direct и с `-L`) и в подключённом Chrome через `browser` (для страниц за Cloudflare/WAF и таймаутов).

Готовый ревьюируемый SQL: [`scripts/seo-external-404-fixes.sql`](seo-external-404-fixes.sql). Он обёрнут в `BEGIN; ... COMMIT;`, содержит только замены строк URL, не меняет цены/даты/условия и идемпотентен за счёт проверки наличия старого URL. Для `public.universities` пересчитывается `unimatch_catalog_v1.revision` тем же выражением, что и в `scripts/supabase-seo-catalog-references-2026-12-02.sql`.

## Схема источников

- `public.universities`: `id uuid`, `website text`, `admission_requirements jsonb`. Официальные ссылки лежат в `admission_requirements->'unimatch_catalog_v1'` (`media.homepage`, `media.programLinks[].url`, `sources.*.url`). Строки сопоставлены по `admission_requirements#>>'{unimatch_catalog_v1,institutionId}'` (`oc90-*`), чтобы не зависеть от изменения UUID.
- `public.study_cost_references`: `university_id`, `institution_id`, `programme_id`, `season`, `revision`, `published`, `location jsonb`, `tuition jsonb`, `housing jsonb`. Польские источники жилья/обучения (`docs/qa/poland-locations.json`, `docs/qa/poland-tuition.json`) хранятся в `location.sources[]`, `housing.sources[]`, `tuition.href`.

## 10 URL из отчёта Ahrefs

| # | Старый URL (404) | Где в Supabase | Проверка 31.12.2026 | Подтверждённая живая замена | Итог |
| ---: | --- | --- | --- | --- | --- |
| 1 | `https://drugidom.pwr.edu.pl/uploads/zasady_funkcjonowania_ds.pdf` | `study_cost_references` (`oc90-035`, housing source; в fixture с `#page=10`) | `curl` — `000` (таймаут), Chrome — `ERR_CONNECTION_TIMED_OUT`; повтор 31.12.2026 в реальном Chrome — таймаут; корень и все поддомены `pwr.edu.pl` (156.17.75.200) не отвечают. Bing показывает только старый PDF 2019 `prs.pwr.edu.pl/wp-content/uploads/2019/09/Zi_68_2019-z.pdf`, но он тоже не открывается (таймаут) и не относится к 2026/27 | — | **NEEDS_MANUAL_CHECK** (ничего не выдумываем) |
| 2 | `https://esks.pw.edu.pl/en/processes/` | `study_cost_references` (`oc90-032`, housing source) | `curl` — 404; замена — `200 OK` direct | `https://esks.pw.edu.pl/` | Замена подтверждена; локальный fixture уже использует этот URL |
| 3 | `https://www.laureaonline.polimi.it/come-iscriversi/` | `universities` (`oc90-049`) | `curl` — 404; замена — `200 OK` direct | `https://www.laureaonline.polimi.it/futuri-studenti/requisiti/` («Requisiti per l’iscrizione», 200 в Chrome) | Замена подтверждена |
| 4 | `https://irk.uj.edu.pl/en-gb/offer/IiJM_C_26/programme/mathem.comp.scie.adva.trac_s1s_C_en/` | `universities` (`oc90-034`) | `curl` — 404; замена — `200 OK` direct | `https://matinf.uj.edu.pl/en-GB/kandydaci/mcs-advanced-track` | Замена подтверждена; локальный `docs/qa/um04-coverage-2026-12-19.md` обновлён |
| 5 | `https://www.unipd.it/sites/unipd.it/files/2025/Information%20Engineering_non-EU%20students%20residing%20abroad.pdf` | `universities` (`oc90-047`) | `curl` — 404; замена — `200 OK` direct | `https://www.unipd.it/en/corsi-di-laurea/information-engineering` | Замена подтверждена. Старая ссылка из `supabase-seo-sources-patch.sql` на `notices-admission-calls...` теперь даёт `308 -> /en`, поэтому не используется |
| 6 | `https://formations.umontpellier.fr/fr/formations/licence-XA/l1-portail-informatique-KNYKZSA5.html` | `universities` (`oc90-073`) | `curl` — 404; замена — `200 OK` direct | `https://formations.umontpellier.fr/fr/formations/licence-XA/licence-informatique-ME136.html` | Замена подтверждена (канонический URL; старый `l2-l3-...` отдаёт 301 сюда) |
| 7 | `https://univ-grenoble-alpes.fr/` | `universities` (`oc90-071`): `website` и `media.homepage`/JSON | `curl` — 404; замена — `200 OK` direct | `https://www.univ-grenoble-alpes.fr/` | Замена подтверждена |
| 8 | `https://www.univ-grenoble-alpes.fr/les-frais-d-inscription/` | `universities` (`oc90-071`) | `curl` — 404; замена — `200 OK` direct | `https://etudier.univ-grenoble-alpes.fr/candidater-et-vous-inscrire/cout-des-etudes/droits-d-inscription/le-montant-des-droits-d-inscription-a-l-universite-grenoble-alpes-1615749.kjsp` | Замена подтверждена (официальная страница UGA; уже используется в `supabase-seo-sources-patch.sql`) |
| 9 | `https://www.unitn.it/en/study/tuition-fees-and-scholarships` | `universities` (`oc90-053`) | Chrome после Cloudflare challenge — **404 «Page not found»**; `curl` — 403 WAF | `https://www.unitn.it/en/study/fees-scholarships-accommodation` — Chrome сеть: **200 OK** (заголовок «Tuition fees, scholarship and awards, accommodation \| UniTrento»); `curl` получает 403 WAF | Замена подтверждена в реальном браузере |
| 10 | `https://bip.lazarski.pl/fileadmin/user_upload/rektorat/472025/conditions-procedure-and-dates-for-admission-for-law-administration-economics-management-business-2026-2027-no-47-2025.pdf` | `universities` (`oc90-042`) | `curl` — 404; замена — `200 OK` direct | `https://www.lazarski.pl/en/offer/admission` | Замена подтверждена; уже применена в `docs/qa/um04-coverage-2026-12-19.md` |

Итого: **9 подтверждённых замен** и **1 `NEEDS_MANUAL_CHECK`** (`drugidom.pwr.edu.pl`).

## 403 URL — не удалять и не заменять вслепую

| URL | Проверка 31.12.2026 | Вывод |
| --- | --- | --- |
| `uek.krakow.pl` | Chrome: `301 -> https://uek.krakow.pl/` → `200` | Открывается у живого пользователя; 403 у Ahrefs — WAF/краулер |
| `agh.edu.pl` | Chrome/`curl`: `200 OK` | Открывается; не трогаем |
| `onlineservices.polimi.it` (глубокий URL с `RegolamentoPublic.do...`) | `curl`: `202` challenge; Chrome: `202` → `200`, страница «Regolamento didattico del Corso di Studi» 2026/27 | Работает в браузере; 403 — антибот, не менять |
| `unitn.it` (корень) | `curl`: 403 challenge; Chrome: Cloudflare → `200` («UniTrento») | Корень работает; отдельно подтверждено, что старый deep-link `tuition-fees-and-scholarships` — реальный 404, а не WAF |

## Где в репозитории встречаются эти URL

Поиск по отслеживаемым файлам (без `output/`, `dist/`, `.env`, `opencode.json`):

- `docs/qa/poland-locations.json` — ESKS уже заменён на `https://esks.pw.edu.pl/` в PR #4; `drugidom...` оставлен как `NEEDS_MANUAL_CHECK`.
- `docs/qa/um04-coverage-2026-12-19.md` — Lazarski заменён в PR #4; UJ заменён в PR #5 на `matinf.uj.edu.pl/...`.
- `scripts/supabase-seo-sources-patch.sql` — исторический сгенерированный патч от 22.11.2026 (не применялся): всё ещё содержит часть старых URL (UJ, Montpellier, Trento, Grenoble homepage). Если его будут применять, после него нужно применить `scripts/seo-external-404-fixes.sql` (он идемпотентен) либо обновить старый патч перед применением.
- `docs/research/qoder-catalogue-sources-2026-12-02.md`, `scripts/supabase-seo-catalog-references-2026-12-02.sql` — уже ссылаются на живые страницы тарифов UGA.
- `SEO_INDEXING_AUDIT_REPORT.md` — исторический отчёт; записи не переписываем.

## Ревью и ручное применение SQL

1. Открыть `scripts/seo-external-404-fixes.sql`, проверить список замен.
2. Сделать резервную копию/снимок затронутых строк (или прогнать на копии БД).
3. В Supabase SQL Editor выполнить read-only проверки:

```sql
SELECT id, website, admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id
FROM public.universities
WHERE admission_requirements::text ~ '(laureaonline\.polimi\.it/come-iscriversi|irk\.uj\.edu\.pl/en-gb/offer/IiJM_C_26|Information%20Engineering_non-EU|KNYKZSA5|https://univ-grenoble-alpes\.fr/|les-frais-d-inscription|unitn\.it/en/study/tuition-fees-and-scholarships|bip\.lazarski\.pl/fileadmin/user_upload/rektorat/472025)'
   OR website = 'https://univ-grenoble-alpes.fr/';

SELECT university_id, institution_id, programme_id, season, revision
FROM public.study_cost_references
WHERE published = true
  AND position('https://esks.pw.edu.pl/en/processes/' in (location::text || tuition::text || housing::text)) > 0;

SELECT university_id, institution_id, programme_id, season, revision
FROM public.study_cost_references
WHERE published = true
  AND position('drugidom.pwr.edu.pl/uploads/zasady_funkcjonowania_ds.pdf' in (location::text || tuition::text || housing::text)) > 0;
```

4. Только после подтверждения владельцем выполнить `scripts/seo-external-404-fixes.sql` (он уже содержит `BEGIN; ... COMMIT;`). Проверить `RETURNING` и пост-проверки из конца файла.
5. После применения пересобрать сайт с `SEO_FETCH_PUBLIC_CATALOG=1` и прогнать `npm run check:seo -- --protected`; затем проверить Ahrefs/GSC.

`drugidom.pwr.edu.pl` остаётся в БД до ручной проверки: хост не отвечал ни из сети, ни из Chrome. Замену не подбирать без первоисточника.

## Pre-check Supabase (31.12.2026, только read-only `SELECT`)

Выполнено в SQL Editor проекта `UniMatch4.0` (ветка `main`), без `UPDATE`/`BEGIN`/`COMMIT`. Каждый из 10 URL найден ровно в **1 строке** опубликованных данных:

| # | Label | Таблица | Строка / идентификатор | Совпадение |
| ---: | --- | --- | --- | --- |
| 1 | PoliMi | `public.universities` | `d62c924a-3007-42f1-b0e1-24cfe0263ade`, `oc90-049` | JSON каталога |
| 2 | UJ IRK | `public.universities` | `94facad7-e94f-47ad-8bd4-bd67bbb7f592`, `oc90-034` | JSON каталога |
| 3 | Padua PDF | `public.universities` | `d639024b-0c51-435d-b73b-4346f0605042`, `oc90-047` | JSON каталога |
| 4 | Montpellier | `public.universities` | `14ef4130-d8a8-4d41-87ff-8d74320e8800`, `oc90-073` | JSON каталога |
| 5 | Grenoble home | `public.universities` | `61048f5e-394c-4fad-b1aa-fbff7e38b686`, `oc90-071` | JSON каталога и `website` (старый apex) |
| 6 | Grenoble fees | `public.universities` | `61048f5e-394c-4fad-b1aa-fbff7e38b686`, `oc90-071` | JSON каталога |
| 7 | Trento fees | `public.universities` | `193d2531-be5b-448a-b8bc-508e067f2566`, `oc90-053` | JSON каталога |
| 8 | Lazarski PDF | `public.universities` | `69334664-ade1-493e-8aed-db89818e8727`, `oc90-042` | JSON каталога |
| 9 | WUT ESKS | `public.study_cost_references` | `2d268c5b-e4e0-4419-b28a-96df55fd7675`, `oc90-032`, `oc90-032-computer-science-bachelor-review`, `2026/27`, rev `1` | `housing` |
| 10 | PWR drugidom | `public.study_cost_references` | `e1fcc3d3-2b85-415f-b25e-6688099f1cdf`, `oc90-035`, `oc90-035-applied-computer-science-bachelor-review`, `2026/27`, rev `1` | `housing` |

Итого: 8 URL-совпадений в 7 строках `public.universities` (Grenoble — две ссылки в одной строке) и 1 строка `public.study_cost_references` по WUT готовы к `UPDATE` после подтверждения; PWR — 1 строка `study_cost_references`, но без подтверждённой замены (`NEEDS_MANUAL_CHECK`).

## Применение и пост-проверка (31.12.2026)

После подтверждения владельца выполнен только блок `BEGIN; ... COMMIT;` из `scripts/seo-external-404-fixes.sql` (9 подтверждённых URL; PWR не включён). Повторные `SELECT` в SQL Editor:

- все **9 старых 404 URL — 0 строк**;
- все **9 новых URL найдены**: 1 строка на каждый, UJ — 2 (URL также уже был в `study_cost_references`); Grenoble `website` обновлён с apex на `https://www.univ-grenoble-alpes.fr/`;
- каталог `revision` пересчитан и изменился у всех **7 строк `public.universities`** (oc90-034, 042, 047, 049, 053, 071, 073);
- `public.study_cost_references` WUT (`oc90-032`): `old_esks=false`, `new_esks=true`; ревизия осталась `1`, так как исходный SQL обновляет опубликованную строку на месте (новая ревизия не создавалась);
- PWR (`oc90-035`): `drugidom=true`, строка осталась на месте, `revision=1` — не тронута.
