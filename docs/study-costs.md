# Study costs

The existing programme catalogue supplies admissions, matching and annual tuition limits. The separate `public.study_cost_references` table holds historical programme fees, billing terms, programme location evidence, monthly housing tariffs and their sources. A reference covers one programme, one academic year and one housing example per revision. The publication index permits one published revision at a time. Example rent is per bed, for October 2026 through February 2027, excluding deposits and extras.

## Read paths

- The network build reads [reviewed records](../scripts/lib/study-costs.mjs) using the anonymous client and verifies the ten expected programme identities. [Polish guides](../scripts/poland-admissions.mjs) and the Wrocław semester calculator consume that snapshot. A missing or invalid batch fails the network build. Rebuild after publishing a revision. The build reports overdue reviews without changing source dates.
- Search cards and survey results request the [housing subset](../src/lib/studyHousing.js) once per query cache, with a 30-minute freshness window. An unavailable, ambiguous or invalid price is omitted. Both institution and programme IDs must match. No housing data enters ranking or filters.
- The [initial locations and housing](qa/poland-locations.json) and [tuition](qa/poland-tuition.json) are import and regression fixtures. Editorial explanations and the exchange-rate snapshot remain in the repository.

## First-year scenarios

The separate [first-year table](../scripts/supabase-first-year-examples.sql) stores tuition, currency, living estimates, billing scope, sources and review dates for six examples. Bristol, Manchester, Debrecen and Pécs link to existing programmes. Bucharest and Dublin remain standalone. The import date records a transfer of existing examples and does not imply a new source review. These rows never create an admissions match.

The [loader and initial SQL generator](../scripts/lib/year-examples.mjs) guard the figures quoted in the English and Russian copy against unreviewed changes. The network build embeds the calculated presets in both guides and renders six examples with different coverage periods. The default Bucharest example covers tuition and nine months of living costs with a dorm place. Summer and flights are extra. Each card opens its own preset. The profile and Hungary guide pass the reviewed code in the example query parameter. Unmatched profiles open manual entry. Debrecen and Pécs show tuition plus twelve months including housing, with application and exam charges itemised separately. The Pécs scenario assumes two identical non-EU semester bills. It does not create an annual admissions fee. See [Debrecen source refresh](../scripts/supabase-debrecen-fees-2026-12-21.sql) for the guarded change and the conflicting deadlines. When publishing a correction, retain the previous revision and review the [editorial fixture](../src/lib/firstYearExamples.json), source links and both language versions together. Run `node scripts/check-first-year-costs.mjs` and the protected SEO checks. The calculator uses only tuition for its catalogue link.

## Import and checks

For a new database with the same published catalogue, apply [the schema](../scripts/supabase-study-cost-references.sql) once. Generate the initial SQL with `node scripts/study-cost-import.mjs` and review it before applying. The script prints SQL only. Its transaction resolves destination UUIDs and refuses partial or conflicting imports. Live UniMatch already has this migration. Public roles have SELECT only and cannot see unpublished revisions or references for removed programmes.

Run `node scripts/check-study-costs.mjs` offline. To test a disposable PostgreSQL instance, install the optional test dependency with `npm install --prefix .tmp/um-postgres --no-audit --no-fund --ignore-scripts @electric-sql/pglite@0.3.14` and run `node scripts/check-study-cost-db.mjs`. Optionally pass a local published catalogue snapshot as its first argument. These checks never write to Supabase.

## Review and correction

1. Check the original university sources for dates, eligibility, units and exceptions. The first 30-day editorial review is due 19 January 2027. Retain a historical season when a future price is unknown.
2. Export the current published reference to a private JSON file. Keep the same identity, update sourced facts, `checked_on` and `review_due_on`, and increment `revision` by one. Use `node scripts/study-cost-import.mjs --revision <reviewed-row.json>` to generate SQL. Review it and test in a disposable database first.
3. Apply the reviewed statement using an administrative connection. It locks the current revision and publishes the replacement in the same transaction. A stale revision fails. To restore a prior price, publish a new checked revision with the prior facts. Keep the history.
4. Verify public reads, rebuild with `SEO_FETCH_PUBLIC_CATALOG=1`, then run `npm run check:seo -- --protected`. Confirm the affected page, rent total, fee period and budget behaviour after deployment. Adding another season or a different fee category requires its own review and presentation rules.
