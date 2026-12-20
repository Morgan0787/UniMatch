const pln = value => value.toLocaleString('en-US') + ' PLN';

// Only this reviewed five-month scenario has comparable room prices.
export function winterRent(rate) {
  if (!rate || !Array.isArray(rate.sources) || (rate.rates != null && (!Array.isArray(rate.rates) ||
    rate.rates.some(r => !r || !/^\d{4}-(0[1-9]|1[012])$/.test(r.from) || !/^\d{4}-(0[1-9]|1[012])$/.test(r.through))))
    || (rate.rates && rate.amount != null)
    || rate.season !== '2026/27' || rate.unit !== 'bed_month' || rate.currency !== 'PLN'
    || rate.studentCategory !== 'own_student' || rate.occupants !== 2 || !rate.sources?.length) return null;
  const months = ['2026-10', '2026-11', '2026-12', '2027-01', '2027-02'];
  const monthly = months.map(month => {
    if (!rate.rates) {
      const lastDay = new Date(Date.parse(month + '-01T00:00:00Z'));
      lastDay.setUTCMonth(lastDay.getUTCMonth() + 1, 0);
      if (rate.effectiveFrom && rate.effectiveFrom > month + '-01') return null;
      if (rate.effectiveThrough && rate.effectiveThrough < lastDay.toISOString().slice(0, 10)) return null;
      return rate;
    }
    const matches = rate.rates.filter(r => r.from <= month && month <= r.through);
    return matches.length === 1 ? matches[0] : null;
  });
  if (monthly.some(row => !Number.isFinite(row?.amount) || row.amount <= 0
    || (row.maxAmount !== undefined && (!Number.isFinite(row.maxAmount) || row.maxAmount < row.amount)))) return null;
  const labels = monthly.map(row => row.maxAmount > row.amount
    ? row.amount.toLocaleString('en-US') + '–' + pln(row.maxAmount) : pln(row.amount));
  const factors = [...new Set(labels)].map(label => labels.filter(a => a === label).length + ' × ' + label);
  const total = monthly.reduce((sum, row) => sum + row.amount, 0);
  const ceiling = monthly.reduce((sum, row) => sum + (row.maxAmount ?? row.amount), 0);
  return { calculation: factors.join(' + '), total, ceiling };
}

export async function loadHousingReferences(client, signal) {
  const { data, error, count } = await client.from('study_cost_references')
    .select('institution_id,programme_id,housing', { count: 'exact' })
    .eq('published', true).eq('season', '2026/27').eq('housing->>currency', 'PLN').abortSignal(signal);
  if (error || !Array.isArray(data) || data.length !== count) throw Error('housing_unavailable');
  return data;
}

export function programmeHousing(rows, institutionId, programmeId) {
  const matches = rows?.filter(row => row.institution_id === institutionId && row.programme_id === programmeId);
  if (matches?.length !== 1) return null;
  const rate = matches[0].housing;
  const rent = winterRent(rate);
  if (!rent || rate.institutionId !== institutionId || !Array.isArray(rate.residences) || !rate.residences.length
    || !rate.residences.every(name => typeof name === 'string' && name.trim())) return null;
  const href = rate.sources[0];
  if (typeof href !== 'string' || !href.startsWith('https://') || !URL.canParse(href)) return null;
  const url = new URL(href);
  if (url.username || url.password) return null;
  return { ...rent, href, name: rate.residences.join(' / ') };
}
