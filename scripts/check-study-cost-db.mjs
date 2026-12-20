// Disposable PostgreSQL only. This test never opens a network connection.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { importSql, revisionSql } from './study-cost-import.mjs';
import { seed } from './lib/study-costs.mjs';
import { initialExamples, loadYearExamples, yearExampleSql } from './lib/year-examples.mjs';

const { PGlite } = createRequire(new URL('../.tmp/um-postgres/package.json', import.meta.url))('@electric-sql/pglite');
const db = new PGlite();
const read = path => readFileSync(path, 'utf8');
const rows = process.argv[2] ? JSON.parse(read(process.argv[2])) :
  seed.map(({ institution_id, programme_id, location }) => ({
    id: crypto.randomUUID(), catalog: { institutionId: institution_id, state: 'published', programmes: [{
      id: programme_id, name: { value: location.name }, field: { value: location.field ?? 'computer_science' },
      degree: { value: { level: 'Bachelor' } }, teachingLanguage: { value: 'English' },
    }] },
  }));
if (!process.argv[2]) for (const item of initialExamples.filter(row => row.institution_id)) {
  rows.push({ id: crypto.randomUUID(), country: 'United Kingdom', catalog: {
    state: 'published', institutionId: item.institution_id, programmes: [{ id: item.programme_id }],
  } });
}
const count = async () => (await db.query('select count(*)::int as n from public.study_cost_references')).rows[0].n;
try {
  await db.exec(`create role anon; create role authenticated;
    create table public.universities(id uuid primary key, country text, admission_requirements jsonb);
    grant select on public.universities to anon, authenticated;`);
  for (const row of rows) await db.query('insert into public.universities values ($1,$2,$3)',
    [row.id, row.country || 'Poland', JSON.stringify({ unimatch_catalog_v1: row.catalog })]);
  const snapshot = async () => (await db.query('select * from public.universities order by id')).rows;
  const before = await snapshot();
  await db.exec(read(new URL('./supabase-first-year-examples.sql', import.meta.url)));
  await db.exec(yearExampleSql());
  await db.exec(yearExampleSql());
  for (const role of ['anon', 'authenticated']) {
    await db.exec('set role ' + role);
    const { rows: costs } = await db.query('select to_jsonb(t) as item from public.first_year_cost_examples t');
    const data = costs.map(row => row.item);
    const fake = { from() { return this; }, select() { return this; }, eq() { return this; }, in() { return this; },
      abortSignal() { return { count: data.length, data }; } };
    assert.deepEqual(await loadYearExamples(fake), initialExamples);
    data[0].tuition++;
    await assert.rejects(loadYearExamples(fake), /review_first_year_copy/);
    await assert.rejects(db.exec('update public.first_year_cost_examples set published=false'), /permission denied/);
    await db.exec('reset role');
  }
  await db.exec(read(new URL('./supabase-study-cost-references.sql', import.meta.url)));
  const changed = structuredClone(seed);
  changed.at(-1).location.name = 'Missing programme';
  await assert.rejects(db.exec(importSql(changed)), /no rows/);
  assert.equal(await count(), 0, 'Partial batch must roll back');
  await db.exec(importSql());
  await db.exec(importSql());
  assert.equal(await count(), seed.length);
  const conflict = structuredClone(seed);
  conflict[0].tuition.amount++;
  await assert.rejects(db.exec(importSql(conflict)), /Reference conflict/);
  assert.deepEqual(await snapshot(), before);
  const table = 'public.study_cost_references';
  for (const change of ["tuition = '{}'::jsonb", "location = '{}'::jsonb", "housing = '{}'::jsonb",
    "housing = jsonb_set(housing, '{rates}', '[{\"amount\":-1}]')", 'review_due_on = checked_on']) {
    await assert.rejects(db.exec('update ' + table + ' set ' + change), /check constraint/);
  }
  const revised = structuredClone(seed[0]);
  revised.revision = 2;
  revised.housing.amount++;
  await db.exec(revisionSql(revised));
  await assert.rejects(db.exec(revisionSql(revised)), /Stale revision/);
  assert.equal(await count(), seed.length + 1);
  await assert.rejects(db.exec('update ' + table + ' set published = true where revision = 1'), /unique constraint/);
  for (const role of ['anon', 'authenticated']) {
    await db.exec('set role ' + role);
    assert.equal(await count(), seed.length);
    assert.equal((await db.query('select housing from ' + table + ' where revision = 2')).rows[0].housing.amount, revised.housing.amount);
    for (const statement of ['insert into ' + table + ' default values', 'update ' + table + ' set published = false', 'delete from ' + table]) {
      await assert.rejects(db.exec(statement), /permission denied/);
    }
    await db.exec('reset role');
  }
  await db.exec(`update public.universities set admission_requirements = '{}' where id =
    (select university_id from ${table} limit 1); set role anon;`);
  assert.equal(await count(), seed.length - 1);
  console.log('PostgreSQL OK: atomic import, repeat, conflict, constraints, revisions, permissions and withdrawal.');
} finally {
  await db.close();
}
