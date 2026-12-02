-- 2026/27 official references for programmes targeting 2027/28.
-- Run on a copy first. RETURNING lists the rows actually changed.
-- Pavia's flat-rate component belongs in costReferences, outside comparable tuition.
with evidence (row_id, programme_id, source_id, amount, student_category,
               source_title, source_url, evidence_scope, excluded_fee, field_name) as (
  values
    ('61048f5e-394c-4fad-b1aa-fbff7e38b686'::uuid,
     'oc90-071-bachelor-review', 'seo-2026-12-02-uga-fees', 2902,
     'International Licence students charged the differentiated rate',
     'Université Grenoble Alpes — 2026/27 international registration fees',
     'https://etudiant.univ-grenoble-alpes.fr/quotidien/gerer-votre-budget/budget-etudiant/les-frais-d-inscription-a-l-universite/les-droits-d-inscription-pour-les-etudiantes-et-les-etudiants-internationaux/le-montants-des-droits-d-inscription-pour-les-etudiantes-et-les-etudiants-internationaux-1842417.kjsp?RH=1795605011586',
     '2026/27 differentiated Licence registration rate; nationality and exemptions affect the rate.',
     'Living costs', 'tuition'),
    ('14ef4130-d8a8-4d41-87ff-8d74320e8800'::uuid,
     'oc90-073-bachelor-review', 'seo-2026-12-02-montpellier-fees', 2902,
     'International Licence students charged the differentiated rate',
     'Université de Montpellier — International students and 2026/27 reference fees',
     'https://iae.umontpellier.fr/etudiant-international-a-titre-individuel/',
     'University-wide differentiated Licence rate for 2026/27. National-rate eligibility and exemptions affect the rate.',
     'Living costs', 'tuition'),
    ('980d7067-9a96-4327-812d-f9b3c628f575'::uuid,
     'oc90-068-computer-science-common-entry-bachelor-review', 'seo-2026-12-02-ul-fees', 22596,
     'Students assessed by UL as having non-EU fee status',
     'University of Limerick — Undergraduate fees 2026/27 and LM121 fee breakdown',
     'https://www.ul.ie/fees/course-fees/undergraduate-fees/undergraduate-fees-2026-2027',
     'LM121 non-EU course fee €22,700 in 2026/27, including €104 student levy. Tuition alone is €22,596.',
     '€104 student levy for 2026/27', 'tuition'),
    ('e31d2134-2c69-4076-8fb2-633e00abdb88'::uuid,
     'oc90-052-artificial-intelligence-bachelor-review', 'seo-2026-12-02-pavia-fees', 390,
     'Uzbekistan citizens eligible for non-EU Flat Rate Bracket 1',
     'University of Pavia — University fees regulation 2026/27',
     'https://en.unipv.it/sites/sten/files/2026-11/Avviso%20sulla%20contribuzione%20universitaria%20a.a.%202026-27_EN.pdf',
     '2026/27 flat-rate component for Bracket 1, subject to permit and foreign income/asset documentation rules.',
     'Separate tax and administrative charges', 'costReferences'),
    ('db856e88-b736-47d5-9aaf-e3f83b77076f'::uuid,
     'oc90-066-computer-science-bachelor-review', 'seo-2026-12-02-ucd-english', 6.5,
     'international_freshman',
     'University College Dublin — International Prospectus 2026, English language requirements',
     'https://www.ucd.ie/global/t4media/UCD%20International%20Prospectus%202026.pdf#page=16',
     'University-wide 2026 international undergraduate English reference. IELTS Academic overall 6.5 and 6.0 in each component.',
     null, 'languageThreshold')
), targets as (
  select evidence.*, u.admission_requirements, catalog.data, p.programme,
         (p.ordinal - 1)::text as programme_index
  from evidence
  join public.universities as u on u.id = evidence.row_id
  cross join lateral (values (u.admission_requirements->'unimatch_catalog_v1')) as catalog(data)
  cross join lateral jsonb_array_elements(catalog.data->'programmes')
    with ordinality as p(programme, ordinal)
  where catalog.data->>'state' = 'published'
    and catalog.data->>'targetIntakeYear' = '2027'
    and p.programme->>'id' = evidence.programme_id
    and case evidence.field_name
      when 'languageThreshold' then p.programme->'languageThreshold'->>'status' = 'unknown'
        and p.programme->'languageRequirement'->>'status' = 'unknown'
      when 'costReferences' then jsonb_array_length(coalesce(p.programme->'costReferences', '[]')) < 20
        and p.programme->'tuition'->>'status' = 'unknown'
      else p.programme->'tuition'->>'status' = 'unknown'
    end
    and not ((catalog.data->'sources') ? evidence.source_id)
), references_to_add as (
  select targets.*, jsonb_build_object(
    'scope', jsonb_build_object('programmeId', programme_id, 'intakeYear', 2026,
      'studentCategory', student_category, 'route', null, 'schoolCountry', null, 'credential', null),
    'status', 'historical_reference', 'value', null, 'season', null,
    'sourceIds', '[]'::jsonb, 'noticeCode', 'historical', 'applicability', 'unconfirmed',
    'historical', jsonb_build_object(
      'referenceSeason', '2026/27', 'checkedAt', '2026-12-02', 'sourceIds', jsonb_build_array(source_id),
      'value', case when field_name = 'languageThreshold' then jsonb_build_object(
        'type', 'ielts', 'sourceKey', source_id, 'minimum', amount,
        'sections', jsonb_build_object('listening', 6, 'reading', 6, 'writing', 6, 'speaking', 6)
      ) else jsonb_build_object('amount', amount, 'currency', 'EUR', 'period', 'year',
        'feeYear', '2026/27', 'label', case when field_name = 'costReferences' then 'Flat-rate tuition component' else 'Tuition' end,
        'includedFees', jsonb_build_array(case when field_name = 'costReferences' then 'Flat-rate component' else 'Tuition' end),
        'excludedFees', jsonb_build_array(excluded_fee)) end
    )
  ) as fact
  from targets
), updated_catalogs as (
  select row_id, programme_id, admission_requirements,
    jsonb_set(
      jsonb_set(data, array['sources', source_id],
        jsonb_build_object('key', source_id, 'url', source_url,
          'title', source_title, 'checkedAt', '2026-12-02', 'scope', evidence_scope)),
      array['programmes', programme_index, field_name],
      case when field_name = 'costReferences' then coalesce(programme->field_name, '[]') || jsonb_build_array(fact) else fact end
    ) as data
  from references_to_add
)
update public.universities as u
set admission_requirements = jsonb_set(u.admission_requirements, '{unimatch_catalog_v1}',
  jsonb_set(c.data, '{revision}',
    to_jsonb(encode(sha256(convert_to((c.data - 'revision')::text, 'UTF8')), 'hex'))))
from updated_catalogs as c
where u.id = c.row_id
  and u.admission_requirements = c.admission_requirements
returning u.id, c.programme_id;
