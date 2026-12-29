# Чек-лист проверки перед PR и релизом

Выполнять только относящиеся к правке пункты; не пропускать обязательную сборку и `check:seo`.

## 1. Локальная сборка и автопроверки

- [ ] Запустить `npm run build && npm run check:seo`.
- [ ] Если менялись ссылки в навигации или шаблоны discovery-страниц — запустить `npm run check:navigation`.
- [ ] Если менялись каталожные фильтры или сравнение — запустить `node scripts/check-catalog.mjs` / `node scripts/check-comparison.mjs`.
- [ ] Если менялись `.env`-зависимости — убедиться, что секреты не попали в git diff и не залогированы.

## 2. Проверка HTML, метатегов и JSON-LD

- [ ] В собранном `dist/` на новых/изменённых страницах есть непустой `<div id="root">`, один `<h1>` и осмысленный `Title` (50–60 знаков) / `Description` (130–160 знаков).
- [ ] У всех контентных изображений и логотипов вузов заполнен `alt`.
- [ ] Ровно один `<link rel="canonical">` в сыром HTML и совпадает с DOM после гидрации.
- [ ] Для EN/RU/UZ-страниц сохранена двусторонность `hreflang` (+ `x-default`).
- [ ] JSON-LD валиден (без синтаксических ошибок, поля `price`/`priceCurrency` совпадают с видимым текстом).
- [ ] На главной присутствует полная `Organization` schema с `alternateName: "UniMatch (getunimatch.app)"` и реальными `sameAs`.
- [ ] Прогнать изменённый URL/HTML через **Google Rich Results Test** (цель: 0 ошибок вместо 104).

## 3. Проверка URL, редиректов и HTTP-ответов (`curl -I`)

Проверить после локального `npm run preview` или на проде (без цепочек редиректов):

```bash
curl -sI http://www.getunimatch.app/ | grep -iE "HTTP/|location:"
curl -sI https://www.getunimatch.app/ | grep -iE "HTTP/|location:"
curl -sI https://getunimatch.app/ | grep -iE "HTTP/|location:|content-security-policy|strict-transport-security"
curl -sI https://getunimatch.app/universities/oc90-035 | grep -iE "HTTP/|location:"
curl -sI https://getunimatch.app/sitemap.xml | grep -iE "HTTP/|content-type"
curl -sI https://getunimatch.app/robots.txt | grep -iE "HTTP/|content-type"
```

- [ ] Любой удалённый/переименованный `oc90-*` отдаёт **один 308-редирект** сразу на новый `seo_slug` (200).
- [ ] `http://www.` и `https://www.` не образуют цепочку и ведут на `https://getunimatch.app/`.
- [ ] Не появилось новых внутренних ссылок на редиректы, 404, `/Search?filters={...}` или `/University?id=...`.
- [ ] `robots.txt` отдаёт 200 и не блокирует `Googlebot`, `OAI-SearchBot`, `PerplexityBot`, `Claude-SearchBot`.
- [ ] `sitemap.xml` отдаёт 200, содержит только индексируемые URL (без `noindex` и редиректов) и актуальные `<lastmod>`.

## 4. Визуальная и CSP-проверка

- [ ] Открыть изменённые страницы на desktop (~1366 px) и mobile (~390 px): проверить отсутствие перекрытий, битых фото и попапов поверх контента.
- [ ] Проверить консоль браузера: нет ошибок CSP (`script-src 'self'`), 404 на ассетах и ошибок гидрации.

## 5. После деплоя (отдельно по запросу)

- [ ] Отправить обновлённый `sitemap.xml` в GSC и проверить 3–5 ключевых URL через «Проверка URL».
- [ ] Отдельно отмечать: «проверено локально» vs «опубликовано» vs «проверено на проде/в GSC».
