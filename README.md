# UniMatch

![UniMatch — matching engine overview](hero.svg)

Find universities you can actually get into — not just the ones you dream about. UniMatch compares a student's GPA, IELTS, or TOPIK score against real admission requirements across Europe, the US, and Asia, and ranks results by honest admission chance instead of popularity.

## Why it's different

The [catalogue](https://getunimatch.app/Search) supports grid and list views and side-by-side programme comparison. Open a profile to check the selected programme’s published requirements, compare an annual tuition budget and see the source of each figure. First-year examples appear only for matched programmes. A missing living-cost estimate leaves the total unknown.

Most university-search sites are directories: browse, filter, hope. UniMatch inverts that — every listed university carries a transparent match percentage computed from the same numbers admissions officers actually look at (GPA, language scores, acceptance rate), so a student sees realistic reach/target/safety options instead of a wall of logos.

## How it works

The [study costs guide](https://getunimatch.app/guides/study-abroad-costs) and [Russian version](https://getunimatch.app/ru/guides/skolko-stoit-uchitsya-za-rubezhom) compare four first-year examples. Open a card to change its budget, or jump to semester planning and the country tuition table. Country prices cover selected programmes and exclude living costs.

Use the homepage links or **Explore** to browse countries, fields of study, university profiles, application guides and study costs. Search opens the catalog, while **Find my match** opens the admissions survey. The shortcuts beside the currency selector open published resources directly. The calculator is available in English and Russian.

The Countries directory accepts common abbreviations such as UK and USA and supports name search, region and annual tuition filters, and sorting by name, university count or annual tuition. Each price represents one sourced programme. The annual USD filter excludes semester-only fees and missing prices. Open a country to compare its universities, preview programmes and check the original fee and its source where available. The currency selector updates estimates while keeping the original fee visible.

After building, run `npm run check:navigation` to check internal links, fragment targets and reachability from the homepage and each catalog language. See [SEO checks](docs/seo.md).

The Poland guide includes an editable semester example for Wrocław. Tuition and housing are historical references. Only a separately entered annual tuition limit in USD is sent to the Polish bachelor’s search. Without JavaScript the original calculation remains visible.

Network builds also read published Polish examples from Supabase. See [study costs](docs/study-costs.md) for schema setup, access checks, fixture tests and reviewed updates. Run `node scripts/check-study-costs.mjs` offline.

Students can select a display currency in search, the admissions survey, priced university profiles and cost guides. The browser stores the selection locally. Conversion uses the dated ECB snapshot in `src/lib/tuitionExchangeRates.json`. The survey input currency, calculator inputs and USD search limit stay unchanged. Run `node scripts/check-first-year-costs.mjs` to check conversions and budget links.

Public site: [getunimatch.app](https://getunimatch.app/).

Dropdown controls share responsive, keyboard-accessible menus across the survey, programme selection and existing product forms. [UI verification](docs/qa/select-ui-2026-11-07.md).

- **Frontend** — Vite + React + Tailwind, component library via shadcn/ui
- **Backend** — Supabase (Postgres + Auth), migrated off the original Base44 platform
- **Core pages** — `Home`, `Search`, `Recommendations`, `Profile`, `Login`, plus internal tools (`AdminDataQuality`, `AdminFeedback`, `EssayChecker`)
- **Presentation** — actual Sites version-7 landing and shared visual theme, including the interactive particle scene. [Source and QA details](docs/qa/sites-design-port.md).
- **Scroll presentation** — MDX-inspired editorial transitions, reversible scene motion and a light cream palette. Per the 2026-10-17 product decision, Home animation runs independently of the OS reduced-motion setting. [Production diagnosis and checks](docs/qa/production-motion.md).
- **Hero story** — generated relief Earth, subject constellations and a university route controlled by scroll. A loading screen precedes the first frame; the first scroll hides the header/copy and expands the scene. [Implementation, QA and performance limits](docs/qa/hero-particle-story.md).

Search uses warm Liquid Glass materials, amber background light, compact programme cards and mobile filter sheets. [Implementation and release verification](docs/qa/search-liquid-glass-2026-11-07.md).

On mobile Search, drag the top handle down to dismiss Filters and keep your selections. Swipe inside the filter list to scroll.

The catalog displays tuition and its annual limit in whole US dollars. Programmes with confirmed annual tuition above the limit are filtered out. Programmes without a comparable confirmed price stay visible. Programme cards identify the campus when sourced details are available.

Before publishing, run `node scripts/update-tuition-rates.mjs` to refresh the bundled [European Central Bank reference rates](https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html).

University Liquid Glass: a full-width pearl card with amber light and visible information sections, matching filter controls and language menus, plus compact mobile navigation with inline EN / RU / UZ and keyboard/outside dismissal. [Implementation and release verification](docs/qa/university-glass-2026-11-07.md).

Survey Liquid Glass: three survey steps and preliminary matching share a full-width pearl surface, floating glass navigation, outlined subject icons and independently moving amber background light. Completed steps allow returning without losing answers; results show photos and the main qualification caveat. [Implementation, screenshots and verification limits](docs/qa/survey-liquid-glass-2026-11-07.md).

At the end of the survey, you can save compatible answers to your profile and open recommendations. Sign in from the same tab to continue as a guest. Survey tuition and your profile's total budget are set separately.

Recommendations Liquid Glass (8 November 2026): warm pearl cards, profile metrics, segmented filters, smoked glass actions and a floating comparison dock follow the accepted reference. Layout adapts from 320 to 2560 CSS px, with one to four columns. Ranking and protected access are preserved. [Implementation, checks and verification limits](docs/qa/recommendations-glass-2026-11-08.md).

Recommendation filter and sort choices are kept in the page URL. Opening a university from recommendations and returning to the list restores the card's position. The saved list updates after the account write is confirmed.

Amber background motion (8 November 2026): every page except Home shares five independent amber lights across the center and edges, with distinct 11–16-second trajectories. Page canvases expose the light while content cards retain their fills. [Scope and browser verification](docs/qa/ambient-glow-depth-2026-11-08.md).

## Data quality

University records (GPA/IELTS thresholds, deadlines, tuition, scholarships) are collected from official admissions pages rather than generated. Each record is expected to carry a `source_url` and a `verified` flag so the app — and the built-in `AdminDataQuality` tool — can distinguish confirmed data from fields still awaiting verification.

## Getting started

```bash
npm install
npm run dev
```

### Required env vars

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

### Optional env vars

- `VITE_LOGIN_URL` (custom login route)
- `VITE_LLM_FUNCTION_NAME` (default: `invoke-llm`)
- `VITE_TABLE_UNIVERSITY` (default: `universities`)
- `VITE_TABLE_STUDENT_PROFILE` (default: `student_profiles`)
- `VITE_TABLE_USER_FEEDBACK` (default: `user_feedback`)

## Organic discovery

The Vite build generates the sitemap, sourced university profiles, country and subject pages, and published application guides. Vercel Preview and Production builds read the published catalog using the existing public Supabase settings. For a local build with current catalog data, opt in with `SEO_FETCH_PUBLIC_CATALOG=1`. See the [SEO publishing and verification guide](docs/seo.md).

The homepage links to the published university directory, destinations and guides even when JavaScript is disabled. Its main heading and navigation remain available while the interactive globe loads.

## Vercel monitoring

Web Analytics and Speed Insights run on `https://getunimatch.app` for published pages. The integration excludes query strings, fragments, private routes, Preview, and local runs. No custom events are sent.

In the Vercel project `uni_match`, open **Analytics** and **Speed Insights** and enable each feature if it is included in the project's plan. Check the dashboards after the next authorized production release. See the [Web Analytics quickstart](https://vercel.com/docs/analytics/quickstart) and [Speed Insights quickstart](https://vercel.com/docs/speed-insights/quickstart).

## Status

Actively developed, pre-launch solo project. Expect incomplete data coverage and rough edges outside the core search/match flow.

Action status messages appear as in-app notifications, including success confirmations and form errors.

## Agent-assisted development

Historical visual QA screenshots are retained in the [370517c Home archive](docs/qa/archive/370517c-home/README.md), with hashes and restoration instructions. [output/playwright](output/playwright/README.md) remains available for future temporary QA. The [hero previews](assets/hero/unimatch/README.md#files) retain draft/final renders and browser evidence; keep them until their history and baseline value have been reviewed.

Inactive legacy CSS and image-selection source are preserved in the [source archive](docs/archive/source/2026-10-13/README.md), with original paths, hashes and restoration instructions.

Start with [AGENTS.md](AGENTS.md) for task-specific guidance. [Context routing](docs/agents/context/README.md) identifies which documents to read; [documentation maintenance](docs/agents/context/MAINTENANCE.md) defines when to update them. For the Codex/OpenCode profile switch, see the [agent setup guide](docs/agents/README.md).

Search pagination (7 November 2026): numbered buttons highlight the current page, retain first/last pages with ellipses, without a separate result count below. Mobile navigation uses two rows. URL and filter navigation are preserved.

Search toolbar: the search and filter controls sit directly on the continuous page background, without a separate panel fill or divider.

Wide Search layout: from 1600 px, the catalogue uses four columns; its heading, toolbar, navigation and footer share a fluid container capped at 1800 px. Smaller layouts retain their existing breakpoints.

UI fixes (8 November 2026): subject choices use amber selection without checkmarks; the undecided choice spans the grid with a compass icon. Survey language lists and the navigation language menu use translucent pearl glass. Search IELTS choices display integer scores correctly after selection and reload. Photo disclosures are available on the university page instead of compact cards. [Checks and limits](docs/qa/glass-ui-fixes-2026-11-08.md).
