import { toUsd } from '../src/lib/tuitionCurrency.js';

/** Select a sourced tuition example without converting semester fees into annual fees. */
export function destinationFee(institutions) {
  const examples = [];
  for (const institution of institutions ?? []) {
    for (const programme of institution.programmes ?? []) {
      const tuition = programme.tuition;
      if (tuition?.status !== 'current_verified' || tuition.applicability !== 'confirmed' || !tuition.quote
        || !tuition.feeYear || !tuition.scope || tuition.scope.programmeId !== programme.id) continue;
      const period = ['year', '12_months', 'academic_year_9_months'].includes(tuition.period)
        ? 'year' : tuition.period === 'semester' ? 'semester' : null;
      const source = programme.evidenceSources?.find(item => item.fact === 'tuition' && /^https:\/\//i.test(item.url));
      const { amount, currency } = tuition.quote;
      const usd = toUsd(amount, currency);
      if (!period || !source || usd == null || !programme.name || !institution.name) continue;
      const scope = [tuition.scope.studentCategory, tuition.scope.schoolCountry,
        tuition.scope.credential, tuition.scope.route]
        .filter(Boolean).map(value => String(value).replaceAll('_', ' ').replace('non eu eea', 'Non-EU/EEA'));
      if (tuition.scope.intakeYear && !String(tuition.feeYear).includes(tuition.scope.intakeYear)) {
        scope.push(tuition.scope.intakeYear + ' intake');
      }
      if (tuition.scope.evidenceScope) scope.push(tuition.scope.evidenceScope);
      const original = new Intl.NumberFormat('en', { maximumFractionDigits: 20 }).format(amount);
      examples.push({
        usd, period,
        title: `${institution.name} · ${programme.name}`,
        detail: `${currency} ${original} per ${period} · ${tuition.feeYear}${scope.length ? ' · ' + scope.join(' · ') : ''}`,
        href: source.url,
      });
    }
  }
  examples.sort((a, b) => Number(a.period !== 'year') - Number(b.period !== 'year')
    || a.usd - b.usd || a.title.localeCompare(b.title) || a.href.localeCompare(b.href));
  return examples[0] ?? null;
}
