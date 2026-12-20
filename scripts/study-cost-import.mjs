import { seed, validateReference } from './lib/study-costs.mjs';
import { winterRent } from '../src/lib/studyHousing.js';
import { pathToFileURL } from 'node:url';
import { readFileSync } from 'node:fs';

// Build an all-or-nothing import. Resolve UUIDs in the destination database.
export function importSql(rows = seed) {
  if (!rows.length || new Set(rows.map(row => row.programme_id)).size !== rows.length) throw Error('invalid_import_batch');
  for (const row of rows) {
    validateReference(row);
    if (!winterRent(row.housing) || row.revision !== 1) throw Error('invalid_import_reference');
  }
  const json = JSON.stringify(rows);
  if (json.includes('$batch$') || json.includes('$costs$')) throw Error('invalid_import_delimiter');
  return `do $costs$
declare
  item jsonb;
  uid uuid;
  current_row public.study_cost_references;
begin
  for item in select value from jsonb_array_elements($batch$${json}$batch$::jsonb)
  loop
    select u.id into strict uid from public.universities u
    cross join lateral jsonb_array_elements(u.admission_requirements#>'{unimatch_catalog_v1,programmes}') p
    where u.country = 'Poland'
      and u.admission_requirements#>>'{unimatch_catalog_v1,state}' = 'published'
      and u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = item->>'institution_id'
      and p->>'id' = item->>'programme_id' and p#>>'{name,value}' = item#>>'{location,name}'
      and p#>>'{degree,value,level}' = 'Bachelor' and p#>>'{teachingLanguage,value}' = 'English'
      and p#>>'{field,value}' = coalesce(item#>>'{location,field}', 'computer_science')
    for share of u;

    insert into public.study_cost_references
      (university_id, institution_id, programme_id, season, revision, published,
       checked_on, review_due_on, location, tuition, housing)
    values (uid, item->>'institution_id', item->>'programme_id', item->>'season', 1, true,
      (item->>'checked_on')::date, (item->>'review_due_on')::date,
      item->'location', item->'tuition', item->'housing')
    on conflict (university_id, programme_id, season, revision) do nothing;

    select * into strict current_row from public.study_cost_references
    where university_id = uid and programme_id = item->>'programme_id'
      and season = item->>'season' and revision = 1 and published;
    if (to_jsonb(current_row) - 'university_id' - 'recorded_at' - 'published') is distinct from item then
      raise exception 'Reference conflict for %', item->>'programme_id';
    end if;
  end loop;
end $costs$;`;
}

// Generate SQL for a reviewed replacement. Keep the previous version for rollback.
export function revisionSql(row) {
  const expected = seed.find(r => r.institution_id === row.institution_id && r.programme_id === row.programme_id);
  if (!expected || row.revision < 2 || !winterRent(row.housing)) throw Error('invalid_revision');
  validateReference(row, expected);
  const json = JSON.stringify(row);
  if (json.includes('$batch$') || json.includes('$costs$')) throw Error('invalid_import_delimiter');
  return `do $costs$
declare
  item jsonb := $batch$${json}$batch$::jsonb;
  prior public.study_cost_references;
begin
  select * into strict prior from public.study_cost_references
    where published and institution_id = item->>'institution_id'
      and programme_id = item->>'programme_id' and season = item->>'season' for update;
  if prior.revision + 1 <> (item->>'revision')::integer
      or prior.checked_on > (item->>'checked_on')::date
      or not exists (select from public.universities u where u.id = prior.university_id
        and u.admission_requirements#>>'{unimatch_catalog_v1,state}' = 'published'
        and u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = prior.institution_id
        and u.admission_requirements#>'{unimatch_catalog_v1,programmes}' @>
          jsonb_build_array(jsonb_build_object('id', prior.programme_id, 'name', jsonb_build_object('value', item#>>'{location,name}')))) then
    raise exception 'Stale revision or missing programme';
  end if;
  update public.study_cost_references set published = false
    where university_id = prior.university_id and programme_id = prior.programme_id
      and season = prior.season and revision = prior.revision;
  insert into public.study_cost_references
    (university_id, institution_id, programme_id, season, revision, published,
     checked_on, review_due_on, location, tuition, housing)
  values (prior.university_id, prior.institution_id, prior.programme_id, prior.season, prior.revision + 1, true,
    (item->>'checked_on')::date, (item->>'review_due_on')::date, item->'location', item->'tuition', item->'housing');
end $costs$;`;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (process.argv.length === 2) console.log(importSql());
  else if (process.argv[2] === '--revision' && process.argv.length === 4)
    console.log(revisionSql(JSON.parse(readFileSync(process.argv[3], 'utf8'))));
  else throw Error('Expected --revision <reviewed-row.json>');
}
