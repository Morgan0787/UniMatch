-- Calculator scenarios can cover a faculty or a course outside the matching catalogue.
create table public.first_year_cost_examples (
  code text not null check (code ~ '^[a-z][a-z0-9_-]+$'),
  revision integer not null check (revision > 0),
  published boolean not null default false,
  name text not null check (length(name) > 0),
  institution_id text,
  programme_id text,
  scope text not null check (length(scope) > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  tuition numeric not null check (tuition >= 0 and tuition < 'Infinity'::numeric),
  living jsonb not null,
  sources text[] not null check (cardinality(sources) >= 2 and array_position(sources, null) is null
    and array_to_string(sources, ' ') ~ '^https://[^ ]+( https://[^ ]+)+$'),
  imported_on date not null,
  review_due_on date not null check (review_due_on > imported_on),
  primary key (code, revision),
  check ((institution_id is null) = (programme_id is null)),
  check ((case when living ? 'housingRON' then
    currency = 'EUR' and jsonb_typeof(living->'monthlyEUR') = 'object'
    and (living->>'housingRON')::numeric > 0 and (living->>'months')::integer between 1 and 12
    and not (living ?| array['min','max'])
  else jsonb_typeof(living->'min') = 'number' and jsonb_typeof(living->'max') = 'number'
    and (living->>'min')::numeric >= 0 and (living->>'max')::numeric >= (living->>'min')::numeric
  end) is true)
);
create unique index first_year_one_published on public.first_year_cost_examples(code) where published;
alter table public.first_year_cost_examples enable row level security;
revoke all privileges on public.first_year_cost_examples from public, anon, authenticated;
grant select on public.first_year_cost_examples to anon, authenticated;
create policy read_published_first_year_examples on public.first_year_cost_examples
  for select to anon, authenticated using (published and (institution_id is null or exists (
    select 1 from public.universities u
    where u.admission_requirements#>>'{unimatch_catalog_v1,state}' = 'published'
      and u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = first_year_cost_examples.institution_id
      and u.admission_requirements#>'{unimatch_catalog_v1,programmes}' @>
        jsonb_build_array(jsonb_build_object('id', first_year_cost_examples.programme_id))
  )));
