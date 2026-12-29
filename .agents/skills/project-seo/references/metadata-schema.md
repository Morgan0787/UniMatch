# Метатеги, `alt` и Schema.org JSON-LD

Все метатеги и JSON-LD должны присутствовать **в сыром пререндеренном HTML** (через `scripts/seo-plugin.mjs` и `src/lib/seo.js`) и точно совпадать с видимым текстом страницы.

## Лимиты и правила метатегов

- **`Title`:** целевой ориентир **50–60 символов** (не обрезать главное слово; в Ahrefs и Bing сейчас **17 длинных Title**). Ставить ключевой факт/год ближе к началу, бренд `| UniMatch` — в конце.
- **`Meta Description`:** целевой ориентир **130–160 символов** (в Ahrefs сейчас **7 коротких Description**). Включать конкретную пользу (цены, IELTS, дедлайны, число программ).
- **`H1`:** ровно один на страницу, согласован с `Title` и интентом.
- **`img alt`:** осмысленное описание для контентных изображений и логотипов вузов (в Bing **14 страниц без `alt`**). Для чисто декоративных иконок допустим `alt=""`.
- **Canonical / OG:** единственный `canonical`, `og:title`, `og:description`, `og:url`, `og:image` (1200×630), `twitter:card: summary_large_image`.

## Состояние `src/lib/seo.js` и 104 ошибки Rich Results

- В `src/lib/seo.js` уже есть базовый `Organization` (`@id`, `name`, `url`, `logo`), но не хватает `alternateName`, `description` и реальных `sameAs` (поэтому Ahrefs помечает `Organization` как `Missing / Incomplete`).
- В Ahrefs зафиксировано **104 ошибки валидации Rich Results** (ровно по числу 104 опубликованных профилей вузов), в GSC `Вид в поиске.csv` — **0 строк**. Перед правками проверить один реальный профиль в Rich Results Test и чинить общий шаблон разом.

## Шаблоны JSON-LD

### 1. `Organization` (на главной — против коллизии бренда)
```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://getunimatch.app/#organization",
  "name": "UniMatch",
  "alternateName": "UniMatch (getunimatch.app)",
  "url": "https://getunimatch.app/",
  "description": "International university discovery and tuition comparison platform for EN, RU, and UZ applicants.",
  "sameAs": []
}
```
Добавлять в `sameAs` **только реально существующие** публичные профили (LinkedIn, Telegram и др.).

### 2. `BreadcrumbList` (все внутренние страницы)
```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    { "@type": "ListItem", "position": 1, "name": "Home", "item": "https://getunimatch.app/" },
    { "@type": "ListItem", "position": 2, "name": "Universities", "item": "https://getunimatch.app/universities" },
    { "@type": "ListItem", "position": 3, "name": "Poland", "item": "https://getunimatch.app/countries/poland" },
    { "@type": "ListItem", "position": 4, "name": "Lodz University of Technology" }
  ]
}
```

### 3. `CollegeOrUniversity` + `EducationalOccupationalProgram` (карточка вуза)
```json
{
  "@context": "https://schema.org",
  "@type": "CollegeOrUniversity",
  "name": "Lodz University of Technology",
  "url": "https://getunimatch.app/universities/pl-lodz-university-of-technology",
  "sameAs": ["https://p.lodz.pl/en"],
  "address": { "@type": "PostalAddress", "addressLocality": "Lodz", "addressCountry": "PL" },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "English-taught Degree Programmes",
    "itemListElement": [
      {
        "@type": "EducationalOccupationalProgram",
        "name": "Computer Science (BSc)",
        "educationalProgramMode": "onsite",
        "timeToComplete": "P3Y6M",
        "inLanguage": "en",
        "offers": { "@type": "Offer", "priceCurrency": "EUR", "category": "Tuition" }
      }
    ]
  }
}
```
Подставлять **только подтверждённые** `price` / `priceCurrency` из Supabase, совпадающие с видимым текстом.

### 4. `FAQPage` (гайды и карточки с уникальным FAQ)
```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "Вопрос с реальной цифрой или критерием?",
      "acceptedAnswer": { "@type": "Answer", "text": "Краткий проверенный ответ, совпадающий с текстом страницы." }
    }
  ]
}
```
