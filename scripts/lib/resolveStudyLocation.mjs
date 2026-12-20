// Local editorial preview only. Never pass a reference to admissions matching.
export function resolveStudyLocation(draft, institution, programmeId) {
  const programme = institution.programmes.find(p => p.id === programmeId);
  const matches = draft.locations.filter(row => row.programmeId === programmeId
    && row.institutionId === institution.institutionId);
  if (!programme || matches.length !== 1 || institution.country !== draft.country
    || institution.targetIntakeYear !== draft.targetIntakeYear) return null;
  const row = matches[0];
  const facts = programme.facts;
  if (![facts.name, facts.degree, facts.teachingLanguage].every(fact =>
    fact?.status === 'current_verified' && fact.applicability === 'confirmed')) return null;
  if (row.cityStatus !== 'verified' || row.evidenceLevel !== 'programme'
    || !row.cityId || !row.sources?.length || !draft.checkedAt
    || facts.name?.value !== row.name || facts.degree?.value?.level !== draft.degree
    || facts.teachingLanguage?.value !== draft.language) return null;
  return row;
}

export function previewHousing(draft, institution, programmeId, selection) {
  const location = resolveStudyLocation(draft, institution, programmeId);
  if (!location || !selection?.id || !Number.isInteger(selection.months)
    || selection.months < 1 || selection.months > 12) return null;
  const matches = draft.housing.filter(rate => rate.id === selection.id
    && rate.institutionId === institution.institutionId && rate.cityId === location.cityId
    && rate.season === selection.season && rate.studentCategory === selection.studentCategory
    && rate.residences.includes(selection.residence) && rate.occupants === selection.occupants
    && rate.unit === 'bed_month' && rate.sources?.length && rate.currency
    && Number.isFinite(rate.amount) && rate.amount >= 0);
  if (matches.length !== 1) return null;
  const [rate] = matches;
  return { referenceOnly: true, season: rate.season, currency: rate.currency,
    housing: rate.amount * selection.months, sources: rate.sources };
}
