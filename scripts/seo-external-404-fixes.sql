-- UniMatch SEO PR #5: external 404 official-source URL replacements.
-- REVIEW ONLY. NOT APPLIED AUTOMATICALLY.
--
-- Scope:
--   * public.universities.admission_requirements (JSONB catalog) and website for oc90-071
--   * public.study_cost_references (current published revision; location/tuition/housing JSONB)
--
-- Only URL strings are replaced. Prices, dates, deadlines, scopes and admission facts are not changed.
-- Every UPDATE is guarded by institution id and by the presence of the old URL, so re-running is a no-op.
-- For public.universities the catalog revision hash is recomputed with the same expression used by
-- scripts/supabase-seo-catalog-references-2026-12-02.sql.
--
-- Before running, review scripts/seo-external-404-fixes.md and run the read-only pre-checks there.
-- NOT INCLUDED: https://drugidom.pwr.edu.pl/uploads/zasady_funkcjonowania_ds.pdf
--   -> NEEDS_MANUAL_CHECK (host timed out in curl and real browser on 2026-12-31).
-- NOT INCLUDED: 403 WAF URLs (uek.krakow.pl, agh.edu.pl, onlineservices.polimi.it, unitn.it root).

BEGIN;

-- 1. Politecnico di Milano (oc90-049) — old enrollment page 404 -> official enrollment requirements (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://www.laureaonline.polimi.it/come-iscriversi/',
    'https://www.laureaonline.polimi.it/futuri-studenti/requisiti/')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-049'
    AND position('https://www.laureaonline.polimi.it/come-iscriversi/' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 2. Jagiellonian University (oc90-034) — old IRK programme URL 404 -> live faculty programme page (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://irk.uj.edu.pl/en-gb/offer/IiJM_C_26/programme/mathem.comp.scie.adva.trac_s1s_C_en/',
    'https://matinf.uj.edu.pl/en-GB/kandydaci/mcs-advanced-track')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-034'
    AND position('https://irk.uj.edu.pl/en-gb/offer/IiJM_C_26/programme/mathem.comp.scie.adva.trac_s1s_C_en/' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 3. University of Padua (oc90-047) — old 2025 PDF 404 -> live official Information Engineering page (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://www.unipd.it/sites/unipd.it/files/2025/Information%20Engineering_non-EU%20students%20residing%20abroad.pdf',
    'https://www.unipd.it/en/corsi-di-laurea/information-engineering')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-047'
    AND position('https://www.unipd.it/sites/unipd.it/files/2025/Information%20Engineering_non-EU%20students%20residing%20abroad.pdf' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 4. University of Montpellier (oc90-073) — old L1 portal URL 404 -> live canonical Licence Informatique page (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://formations.umontpellier.fr/fr/formations/licence-XA/l1-portail-informatique-KNYKZSA5.html',
    'https://formations.umontpellier.fr/fr/formations/licence-XA/licence-informatique-ME136.html')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-073'
    AND position('https://formations.umontpellier.fr/fr/formations/licence-XA/l1-portail-informatique-KNYKZSA5.html' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 5. Universite Grenoble Alpes (oc90-071) — apex homepage 404 -> canonical www homepage (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://univ-grenoble-alpes.fr/',
    'https://www.univ-grenoble-alpes.fr/')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-071'
    AND position('https://univ-grenoble-alpes.fr/' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

UPDATE public.universities
SET website = 'https://www.univ-grenoble-alpes.fr/'
WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-071'
  AND website = 'https://univ-grenoble-alpes.fr/'
RETURNING id, website;

-- 6. Universite Grenoble Alpes (oc90-071) — old fees page 404 -> live official registration fees page (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://www.univ-grenoble-alpes.fr/les-frais-d-inscription/',
    'https://etudier.univ-grenoble-alpes.fr/candidater-et-vous-inscrire/cout-des-etudes/droits-d-inscription/le-montant-des-droits-d-inscription-a-l-universite-grenoble-alpes-1615749.kjsp')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-071'
    AND position('https://www.univ-grenoble-alpes.fr/les-frais-d-inscription/' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 7. University of Trento (oc90-053) — old tuition fees page confirmed 404 in browser -> live fees/scholarships page (browser HTTP 200; curl gets WAF 403).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://www.unitn.it/en/study/tuition-fees-and-scholarships',
    'https://www.unitn.it/en/study/fees-scholarships-accommodation')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-053'
    AND position('https://www.unitn.it/en/study/tuition-fees-and-scholarships' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 8. Lazarski University (oc90-042) — old admission rules PDF 404 -> live official admission page (200).
WITH replaced AS (
  SELECT id, replace(admission_requirements::text,
    'https://bip.lazarski.pl/fileadmin/user_upload/rektorat/472025/conditions-procedure-and-dates-for-admission-for-law-administration-economics-management-business-2026-2027-no-47-2025.pdf',
    'https://www.lazarski.pl/en/offer/admission')::jsonb AS data
  FROM public.universities
  WHERE admission_requirements#>>'{unimatch_catalog_v1,institutionId}' = 'oc90-042'
    AND position('https://bip.lazarski.pl/fileadmin/user_upload/rektorat/472025/conditions-procedure-and-dates-for-admission-for-law-administration-economics-management-business-2026-2027-no-47-2025.pdf' in admission_requirements::text) > 0
)
UPDATE public.universities AS u
SET admission_requirements = jsonb_set(
  replaced.data,
  '{unimatch_catalog_v1,revision}',
  to_jsonb(encode(sha256(convert_to(((replaced.data -> 'unimatch_catalog_v1') - 'revision')::text, 'UTF8')), 'hex'))
)
FROM replaced
WHERE u.id = replaced.id
RETURNING u.id, u.admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id;

-- 9. Warsaw University of Technology (oc90-032), study_cost_references (published 2026/27 housing source) —
-- old ESKS processes page 404 -> live official ESKS homepage (200); aligned with docs/qa/poland-locations.json.
WITH replaced AS (
  SELECT university_id, programme_id, season, revision,
         replace(location::text, 'https://esks.pw.edu.pl/en/processes/', 'https://esks.pw.edu.pl/')::jsonb AS location,
         replace(tuition::text, 'https://esks.pw.edu.pl/en/processes/', 'https://esks.pw.edu.pl/')::jsonb AS tuition,
         replace(housing::text, 'https://esks.pw.edu.pl/en/processes/', 'https://esks.pw.edu.pl/')::jsonb AS housing
  FROM public.study_cost_references
  WHERE published = true
    AND institution_id = 'oc90-032'
    AND position('https://esks.pw.edu.pl/en/processes/' in (location::text || tuition::text || housing::text)) > 0
)
UPDATE public.study_cost_references AS r
SET location = replaced.location,
    tuition = replaced.tuition,
    housing = replaced.housing
FROM replaced
WHERE r.university_id = replaced.university_id
  AND r.programme_id = replaced.programme_id
  AND r.season = replaced.season
  AND r.revision = replaced.revision
RETURNING r.university_id, r.institution_id, r.programme_id, r.season, r.revision;

COMMIT;

-- Post-check (run separately after review):
-- SELECT id, admission_requirements#>>'{unimatch_catalog_v1,institutionId}' AS institution_id
-- FROM public.universities
-- WHERE admission_requirements::text ~ '(laureaonline\.polimi\.it/come-iscriversi|irk\.uj\.edu\.pl/en-gb/offer/IiJM_C_26|Information%20Engineering_non-EU|KNYKZSA5|https://univ-grenoble-alpes\.fr/|les-frais-d-inscription|unitn\.it/en/study/tuition-fees-and-scholarships|bip\.lazarski\.pl/fileadmin/user_upload/rektorat/472025)'
--    OR website = 'https://univ-grenoble-alpes.fr/';
--
-- SELECT university_id, institution_id, programme_id, season, revision
-- FROM public.study_cost_references
-- WHERE published = true AND position('https://esks.pw.edu.pl/en/processes/' in (location::text || tuition::text || housing::text)) > 0;
--
-- NEEDS_MANUAL_CHECK (no UPDATE here):
-- SELECT university_id, institution_id, programme_id, season, revision
-- FROM public.study_cost_references
-- WHERE published = true AND position('drugidom.pwr.edu.pl/uploads/zasady_funkcjonowania_ds.pdf' in (location::text || tuition::text || housing::text)) > 0;
