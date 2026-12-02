# Qoder SEO continuation and catalogue source audit

**Checked:** 2026-12-02
**Purpose:** Source audit for the missing-tuition catalogue rows in the temporary Qoder SEO snapshot. The proposed SQL was verified on a local PostgreSQL copy of the published catalogue.

## Scope and safe-use rule

The snapshot `scripts/.tmp-rows.json` in the local `unimatch-seo` Qoder checkout identifies the rows below as missing and sets `targetIntakeYear` to 2027. It is a research snapshot, not proof of current database state. Most verified university figures below are explicitly for academic year 2026/27. They are historical references for 2027/28 entry and must not be presented as confirmed 2027/28 fees. Keep the original currency and billing period in the underlying source facts. For 2027/28, use “Not published” until the institution publishes that intake's fees.

## Precise official fee evidence

| Target catalogue programme | Officially published fee and scope | Status for target 2027 intake | Official source |
|---|---|---|---|
| University of Pavia — Artificial Intelligence (`oc90-052-artificial-intelligence-bachelor-review`) | **€390/year flat-rate tuition component** in AY 2026/27 for Uzbekistan citizens in the non-EU Flat Rate Bracket 1; the regulation lists Uzbekistan and sets this bracket to €390 for both Humanities and Science areas. Flat-rate rules apply to non-EU students with a study residence permit who have not submitted the foreign income/assets documentation for income-based assessment. Other tax/administrative charges may be separate. | Official 2026/27 value; historical for 2027/28. A student may opt out of the flat rate and submit documents for an income-based calculation, so €390 is not universal. | [Pavia 2026/27 Fees Regulation, especially §§2.2.6 and Annex 3](https://en.unipv.it/sites/sten/files/2026-11/Avviso%20sulla%20contribuzione%20universitaria%20a.a.%202026-27_EN.pdf) |
| Université Grenoble Alpes — Licence Informatique, parcours Mathématiques-Informatique International (`oc90-071-bachelor-review`) | **€2,902/year differentiated Licence fee** for AY 2026/27; national fee is €178. The university says differentiated fees generally apply to non-EU/EEA/Swiss/Andorran/Monégasque/Québec students, subject to citizenship, programme and personal situation. Exemption requests are possible; an approved exemption can reduce this to the national fee or zero. | Official 2026/27 reference; historical for the 2027/28 target. The university explicitly says 2026/27 is a transition year and students need a new exemption request for 2027/28. Do not assume the 2026/27 amount carries forward. | [UGA international student registration fees](https://etudiant.univ-grenoble-alpes.fr/quotidien/gerer-votre-budget/budget-etudiant/les-frais-d-inscription-a-l-universite/les-droits-d-inscription-pour-les-etudiantes-et-les-etudiants-internationaux/le-montants-des-droits-d-inscription-pour-les-etudiantes-et-les-etudiants-internationaux-1842417.kjsp?RH=1795605011586) |
| University of Montpellier — Licence Informatique (`oc90-073-bachelor-review`) | **€2,902/year** reference differentiated Licence registration fee for AY 2026/27 at Université de Montpellier. Applies to non-EU students who do not qualify for national-rate categories or an exemption; individual status must be assessed. | Official 2026/27 reference; historical for the 2027/28 target. The source does not establish a 2027/28 fee. | [University of Montpellier fee schedule](https://iae.umontpellier.fr/etudiant-international-a-titre-individuel/) and [university-wide rules for 2026/27](https://www.umontpellier.fr/international/etudier-a-letranger/etudiants-internationaux-annee-universitaire-2026-2027) |
| University of Limerick — Computer Science Common Entry, LM121 (`oc90-068-computer-science-common-entry-bachelor-review`) | **€22,700/year non-EU course fee** on the course's fees page: €22,596 tuition + €104 student levy; course page states four years and code LM121. Fee status is based on residency, citizenship and course criteria, so the non-EU rate is not determined by citizenship alone. | Published course fee associated with 2026 entry/current fee levels; historical for the 2027 target. No 2027/28 rate confirmed by this source. | [UL 2026/27 undergraduate fee schedule](https://www.ul.ie/fees/course-fees/undergraduate-fees/undergraduate-fees-2026-2027) and [LM121 tuition and levy breakdown](https://www.ul.ie/study/undergraduate/computer-science-common-entry/fees-and-funding) |

## Official evidence that is insufficient for a precise catalogue amount

| Target programme(s) | What the official page establishes | Why it remains unresolved |
|---|---|---|
| University of Bologna — Business and Economics (`oc90-046-business-and-economics-bachelor-review`) | AY 2026/27 fees include a fixed **€157.04** instalment plus a variable programme-specific amount based on family finances. The maximum depends on the programme; foreign-income documents and eligibility affect the payable amount. | The programme-specific maximum still needs confirmation in the Italian fee schedule. €157.04 is only the fixed component, not an annual total. Do not store it as total tuition. [Official fees and exemptions page](https://www.unibo.it/en/study/enrolment-fees-and-other-procedures/degree-programmes/tuition-fees-and-exemptions) |
| University of Padua — Information Engineering (`oc90-047-information-engineering-bachelor-review`) | AY 2026/27 fee page says non-EU students with a household outside Italy pay a fixed non-recalculable contribution by programme group; the published Group B “Scientific” fee is **€2,990**. Fee reductions and special exemptions may apply. | The audited page did not establish that this exact programme is Group B, so €2,990 is a group-level amount, not yet a verified Information Engineering amount. Confirm its group in the official call before staging. [Official student fees](https://www.unipd.it/en/contribuzione-studentesca) and [2026/27 contribution simulator](https://www.unipd.it/en/simulatore-calcolo-contributi) |
| University of Lille — Licence Informatique (`oc90-072-bachelor-review`) | For AY 2026/27, Lille distinguishes standard national fees from differentiated fees. €178 is the standard Licence rate for eligible categories; “other international students” are directed to the differentiated-fee schedule. First-cycle non-EU students may request a social/personal exemption. | Do not assign €178 to a new non-EU Licence applicant. The official linked one-page differentiated-fee PDF was discoverable but its amount was not extractable in this audit. The exact 2027/28 rate is also unconfirmed. [Tuition-fee rules](https://www.univ-lille.fr/formation/droits-dinscription/page), [exemption rules](https://www.univ-lille.fr/formation/exoneration) |

## Remaining target rows not verified in this pass

The following Italy programme rows still need programme-specific or clearly applicable official evidence before a price can be staged: Politecnico di Milano — Engineering of Computing Systems (IOL online track) (`oc90-049`); Politecnico di Torino — Computer Engineering (`oc90-050`); University of Turin — Business & Management (`oc90-051`); University of Trento — Computer Science (English curriculum) (`oc90-053`); University of Pisa — Management for Business and Economics (`oc90-054`); University of Florence — Sustainable Business for Societal Challenges (`oc90-055`); University of Siena — Economics and Management (`oc90-056`); University of Modena and Reggio Emilia — Business Administration and Management (`oc90-059`); Ca’ Foscari University of Venice — Computer Science (Data Science curriculum) (`oc90-060`).

Other target rows not verified here: University College Dublin — Computer Science (`oc90-066`); Arizona State University — Computer Science BS, Tempe (`asu-tempe-computer-science`); Mississippi State University — Software Engineering (`us-mississippi-state-software-engineering`); Murray State University — Computer Information Systems (`us-murray-state-computer-information-systems`); Wichita State University — Computer Science BS and Management (`us-wichita-computer-science`, `us-wichita-management`). No USA figure is recommended from this pass.

## Audit notes

- Programme names and row IDs were taken from the local Qoder `scripts/.tmp-rows.json` research snapshot; that snapshot's target intake is 2027. Recheck the current catalogue before applying any source data.
- Sources were university-owned pages or university fee regulations. Country-specific fee classifications and exemptions must not be reduced to a citizenship-only rule unless the source says that is sufficient.
- No source above confirms 2027/28 tuition. Keep any retained prior-cycle amount explicitly historical with its original AY, currency, annual period, source URL and checked date; otherwise leave tuition unpublished.

## Proposed catalogue updates

The public snapshot contained 104 institutions and 121 bachelor’s programmes. The guide comparison excludes estimates. On that basis, 40 programmes lacked a comparable published tuition figure before the patch and 37 lacked one after applying it in the local copy. The 50 programmes with non-historical comparable tuition stayed the same.

The [SQL patch](../../scripts/supabase-seo-catalog-references-2026-12-02.sql) stages the four fee references above and the UCD language reference below. For Limerick the comparable annual tuition is €22,596. The separate €104 student levy is recorded in the source context. Pavia’s €390 is stored as a fee component and excluded from tuition comparisons. For 2027/28, continue checking fees, deadlines and entry requirements at the programme source.

University College Dublin's 2026 international undergraduate prospectus lists IELTS Academic 6.5 overall, with 6.0 in each section. The catalogue patch records this as a historical university-wide reference for the Computer Science profile. [UCD International Prospectus 2026, English language requirements](https://www.ucd.ie/global/t4media/UCD%20International%20Prospectus%202026.pdf#page=16).

On a local PostgreSQL copy, the SQL updated five programme profiles. A second run reported zero changes. The catalogue validated, the current tables kept the same totals and the 119 matching records returned the same eligibility inputs.

## Guide review

| Guide | What the reader can do |
|---|---|
| University requirements | Build a shortlist with one row per programme, intake and applicant category and the links to confirm them. |
| Tuition and English-taught programmes | Compare fees for the same billing period and student category and confirm the degree’s teaching language. |
| Academic documents and language scores | Track the original document, translation, source and test requirements before submission. |
| IELTS | Compare programme-specific scores by country and confirm component scores, accepted test formats and validity. |
| Study abroad costs | Compare annual tuition, identify its coverage and add living expenses, visa fees and mandatory extras to a personal budget. |
| Application timeline | Work backwards from deadlines by applicant category, checking language results, document submission and funding milestones. |

The assembled site has 15 guide pages across English, Russian and Uzbek. The three new Russian routes have reciprocal language links with their English versions. They were checked in Chrome at 1366 and 390 CSS pixels.
