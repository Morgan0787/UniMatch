import pilot from '../../docs/qa/poland-locations.json' with { type: 'json' };
import fees from '../../docs/qa/poland-tuition.json' with { type: 'json' };

export const season = '2026/27';
const unique = (rows, test) => {
  const found = rows.filter(test);
  if (found.length !== 1) throw Error('study_cost_reference_identity');
  return found[0];
};

// Reviewed import and offline test fixture. Never substitute this for a failed production read.
export const seed = pilot.locations.map(location => ({
  institution_id: location.institutionId, programme_id: location.programmeId,
  season, revision: 1, checked_on: pilot.checkedAt, review_due_on: '2027-01-19',
  location, tuition: unique(fees, f => f.programmeId === location.programmeId),
  housing: unique(pilot.housing, h => h.institutionId === location.institutionId && h.cityId === location.cityId),
}));

export function dueForReview(rows, today = new Date().toISOString().slice(0, 10)) {
  return rows.filter(row => row.review_due_on <= today).map(row => row.programme_id);
}

function safeSource(value) {
  if (typeof value !== 'string' || !value.startsWith('https://') || !URL.canParse(value)) return false;
  const url = new URL(value);
  return !url.username && !url.password;
}

export function validateReference(row, expected) {
  const { location: l, housing: h, tuition: t } = row;
  if (!l || !h || !t || row.season !== season || t.feeYear !== season || h.season !== season
    || row.institution_id !== l.institutionId || row.programme_id !== l.programmeId
    || t.programmeId !== l.programmeId || h.cityId !== l.cityId || h.institutionId !== l.institutionId
    || (l.cityStatus !== 'candidate' && !(l.cityStatus === 'verified' && l.evidenceLevel === 'programme'))
    || !Number.isSafeInteger(row.revision) || row.revision < 1 || !(row.review_due_on > row.checked_on)
    || ![l,h].every(item => Array.isArray(item.sources) && item.sources.length && item.sources.every(safeSource))
    || !safeSource(t.href) || !Number.isFinite(t.amount) || t.amount < 0 || !t.category
    || !['PLN', 'EUR'].includes(t.currency) || !['semester', 'year'].includes(t.period)
    || !t.terms || Object.values(t.terms).some(n => !Number.isFinite(n) || n <= 0)
    || !Array.isArray(h.residences) || !h.residences.length
    || (expected && (expected.housing.id !== h.id || expected.location.name !== l.name
      || expected.tuition.currency !== t.currency || expected.tuition.period !== t.period
      || Object.keys(expected.tuition.terms).some(key => !(key in t.terms))))) {
    throw Error('invalid_study_cost_reference: ' + row.institution_id);
  }
}

export async function loadStudyCosts(client, signal) {
  let query = client.from('study_cost_references')
    .select('university_id,institution_id,programme_id,season,revision,checked_on,review_due_on,location,tuition,housing', { count: 'exact' })
    .eq('published', true).eq('season', season).in('programme_id', seed.map(row => row.programme_id));
  if (signal) query = query.abortSignal(signal);
  const { data, error, count } = await query;
  if (error || !Array.isArray(data) || data.length !== count || count !== seed.length) throw Error('study_cost_references_incomplete');
  return seed.map(expected => {
    const row = unique(data, r => r.programme_id === expected.programme_id && r.institution_id === expected.institution_id);
    validateReference(row, expected);
    if (!row.university_id) throw Error('study_cost_university_missing');
    return row;
  });
}
