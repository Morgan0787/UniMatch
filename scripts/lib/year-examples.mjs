import { isDeepStrictEqual } from 'node:util';
import examples from '../../src/lib/firstYearExamples.json' with { type: 'json' };
import { calculatorPresets } from '../../src/lib/firstYearCosts.js';

export const initialExamples = examples.map(row => ({
  ...row, revision: 1, published: true,
  ...(['debrecen', 'pecs'].includes(row.code)
    ? { imported_on: '2026-12-21', review_due_on: '2027-01-20' }
    : { imported_on: '2026-12-20', review_due_on: '2027-01-19' }),
}));

export function yearExampleSql() {
  const rows = JSON.stringify(initialExamples);
  if (rows.includes('$rows$') || rows.includes('$import$')) throw Error('invalid_delimiter');
  return `do $import$
declare
  item public.first_year_cost_examples;
  stored public.first_year_cost_examples;
begin
  for item in select * from jsonb_populate_recordset(null::public.first_year_cost_examples, $rows$${rows}$rows$::jsonb)
  loop
    if item.institution_id is not null and 1 <> (
      select count(*) from public.universities u
      where u.admission_requirements#>>'{unimatch_catalog_v1,state}' = 'published'
        and u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = item.institution_id
        and u.admission_requirements#>'{unimatch_catalog_v1,programmes}' @>
          jsonb_build_array(jsonb_build_object('id', item.programme_id))
    ) then raise exception 'Missing or ambiguous parent for %', item.code; end if;
    insert into public.first_year_cost_examples select item.* on conflict (code, revision) do nothing;
    select * into strict stored from public.first_year_cost_examples where code = item.code and revision = item.revision;
    if stored is distinct from item then raise exception 'Example conflict for %', item.code; end if;
  end loop;
end $import$;`;
}

export async function loadYearExamples(client, signal) {
  const { data, error, count } = await client.from('first_year_cost_examples')
    .select('code,name,institution_id,programme_id,scope,currency,tuition,living,sources,review_due_on', { count: 'exact' })
    .eq('published', true).in('code', examples.map(row => row.code)).abortSignal(signal);
  if (error || !Array.isArray(data) || count !== examples.length || data.length !== count)
    throw Error('incomplete_year_examples');
  // Prose quotes these amounts in two languages. A change requires editorial review before release.
  const ordered = examples.map(expected => {
    const row = data.find(item => item.code === expected.code);
    if (!row || !Object.keys(expected).every(key => isDeepStrictEqual(row[key], expected[key])))
      throw Error('review_first_year_copy: ' + expected.code);
    if (row.review_due_on <= new Date().toISOString().slice(0, 10)) console.warn('Review cost example:', row.code);
    return row;
  });
  calculatorPresets(ordered);
  return ordered;
}
