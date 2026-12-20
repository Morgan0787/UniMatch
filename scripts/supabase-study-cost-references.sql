-- A reviewed programme and a housing example for one academic year.
-- Existing admissions data is read only. A later correction gets a new revision.
create table public.study_cost_references (
  university_id uuid not null references public.universities(id) on delete restrict,
  institution_id text not null check (institution_id ~ '^[a-z0-9][a-z0-9-]+$'),
  programme_id text not null check (programme_id ~ '^[a-z0-9][a-z0-9-]+$'),
  season text not null check (season ~ '^[0-9]{4}/[0-9]{2}$'),
  revision integer not null default 1 check (revision > 0),
  published boolean not null default false,
  checked_on date not null,
  review_due_on date not null check (review_due_on > checked_on),
  recorded_at timestamptz not null default now(),
  location jsonb not null,
  tuition jsonb not null,
  housing jsonb not null,
  primary key (university_id, programme_id, season, revision),
  constraint reference_location check ((
    location->>'institutionId' = institution_id and location->>'programmeId' = programme_id
    and length(location->>'cityId') > 0 and length(location->>'name') > 0
    and (location->>'cityStatus' = 'candidate' or
      (location->>'cityStatus' = 'verified' and location->>'evidenceLevel' = 'programme'))
    and jsonb_array_length(location->'sources') > 0 and location#>>'{sources,0}' like 'https://%'
  ) is true),
  constraint reference_fee check ((
    tuition->>'programmeId' = programme_id and tuition->>'feeYear' = season
    and tuition->>'period' in ('semester', 'year') and tuition->>'currency' ~ '^[A-Z]{3}$'
    and jsonb_typeof(tuition->'amount') = 'number' and (tuition->>'amount')::numeric >= 0
    and length(tuition->>'category') > 0 and tuition->>'href' like 'https://%'
    and jsonb_typeof(tuition->'terms') = 'object'
  ) is true),
  constraint reference_housing check ((
    housing->>'institutionId' = institution_id and housing->>'cityId' = location->>'cityId'
    and housing->>'season' = season and housing->>'unit' = 'bed_month'
    and housing->>'currency' ~ '^[A-Z]{3}$' and length(housing->>'id') > 0
    and jsonb_array_length(housing->'sources') > 0 and housing#>>'{sources,0}' like 'https://%'
    and jsonb_array_length(housing->'residences') > 0
    and case when housing ? 'rates' then
      housing->>'amount' is null and jsonb_array_length(housing->'rates') > 0
      and not jsonb_path_exists(housing, '$.rates[*] ? (!exists (@.amount) || @.amount.type() != "number" || @.amount <= 0 || (exists (@.maxAmount) && (@.maxAmount.type() != "number" || @.maxAmount < @.amount)))')
    else jsonb_typeof(housing->'amount') = 'number' and (housing->>'amount')::numeric > 0 end
  ) is true)
);

create unique index study_cost_one_published_version
  on public.study_cost_references (season, institution_id, programme_id) where published;
alter table public.study_cost_references enable row level security;
revoke all privileges on public.study_cost_references from public, anon, authenticated;
grant select on public.study_cost_references to anon, authenticated;
create policy read_published_study_costs on public.study_cost_references
  for select to anon, authenticated using (
    published and exists (
      select 1 from public.universities u
      where u.id = study_cost_references.university_id
        and u.admission_requirements#>>'{unimatch_catalog_v1,state}' = 'published'
        and u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = study_cost_references.institution_id
        and u.admission_requirements#>'{unimatch_catalog_v1,programmes}' @>
          jsonb_build_array(jsonb_build_object('id', study_cost_references.programme_id))
    )
  );
comment on table public.study_cost_references is
  'Versioned editorial references only. Never evidence of eligibility, a future fee, a confirmed campus or an available room.';
