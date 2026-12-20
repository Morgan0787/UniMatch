# Study costs

The existing programme catalogue supplies admissions, matching and annual tuition limits. The separate `public.study_cost_references` table holds historical programme fees, billing terms, programme location evidence, monthly housing tariffs and their sources. A reference covers one programme, one academic year and one housing example per revision. The publication index permits one published revision at a time. Example rent is per bed, for October 2026 through February 2027, excluding deposits and extras.

## Read paths

- The network build reads [reviewed records](../scripts/lib/study-costs.mjs) using the anonymous client and verifies the ten expected programme identities. [Polish guides](../scripts/poland-admissions.mjs) and the Wrocław semester calculator consume that snapshot. A missing or invalid batch fails the network build. Rebuild after publishing a revision. The build reports overdue reviews without changing source dates.
- Search cards and survey results request the [housing subset](../src/lib/studyHousing.js) once per query cache, with a 30-minute freshness window. An unavailable, ambiguous or invalid price is omitted. Both institution and programme IDs must match. No housing data enters ranking or filters.
- The [initial locations and housing](qa/poland-locations.json) and [tuition](qa/poland-tuition.json) are import and regression fixtures. Editorial explanations, the exchange-rate snapshot and non-Polish calculator presets remain in the repository.

## Import and checks

For a new database with the same published catalogue, apply [the schema](../scripts/supabase-study-cost-references.sql) once. Generate the initial SQL with `node scripts/study-cost-import.mjs` and review it before applying. The script prints SQL only. Its transaction resolves destination UUIDs and refuses partial or conflicting imports. Live UniMatch already has this migration. Public roles have SELECT only and cannot see unpublished revisions or references for removed programmes.

Run `node scripts/check-study-costs.mjs` offline. To test a disposable PostgreSQL instance, install the optional test dependency with `npm install --prefix .tmp/um-postgres --no-audit --no-fund --ignore-scripts @electric-sql/pglite@0.3.14` and run `node scripts/check-study-cost-db.mjs`. Optionally pass a local published catalogue snapshot as its first argument. These checks never write to Supabase.

## Review and correction

1. Check the original university sources for dates, eligibility, units and exceptions. The first 30-day editorial review is due 19 January 2027. Retain a historical season when a future price is unknown.
2. Export the current published reference to a private JSON file. Keep the same identity, update sourced facts, `checked_on` and `review_due_on`, and increment `revision` by one. Use `node scripts/study-cost-import.mjs --revision <reviewed-row.json>` to generate SQL. Review it and test in a disposable database first.
3. Apply the reviewed statement using an administrative connection. It locks the current revision and publishes the replacement in the same transaction. A stale revision fails. To restore a prior price, publish a new checked revision with the prior facts. Keep the history.
4. Verify public reads, rebuild with `SEO_FETCH_PUBLIC_CATALOG=1`, then run `npm run check:seo -- --protected`. Confirm the affected page, rent total, fee period and budget behaviour after deployment. Adding another season or a different fee category requires its own review and presentation rules.
