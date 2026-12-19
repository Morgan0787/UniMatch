export const affordableProgrammes = [
  {
    name: 'Alexandru Ioan Cuza University of Iași', country: 'Romania',
    programme: 'Computer Science (English)', year: '2026/27', currency: 'EUR', amount: 3500,
    url: 'https://www.uaic.ro/wp-content/uploads/2026/02/Registration-for-NON-EU-citizens-2026-2027.pdf',
    programmeUrl: 'https://info.uaic.ro/uncategorized/computer-science-ro-en/',
  },
  {
    name: 'Babeș-Bolyai University', country: 'Romania',
    programme: 'Mathematics for Computer Science', year: '2026/27', currency: 'EUR', amount: 7000,
    url: 'https://cci.ubbcluj.ro/wp-content/uploads/2026/02/Academic-Offer-Bachelor-Level-2026-2.pdf',
    programmeUrl: 'https://cci.ubbcluj.ro/admission-international-students/candidates-from-other-countries/bachelor/',
  },
  {
    name: 'West University of Timișoara', country: 'Romania',
    programme: 'Computer Science (English)', year: null, currency: 'EUR', amount: 2430,
    url: 'https://admission.uvt.ro/study-programmes/computer-science/',
    programmeUrl: 'https://admission.uvt.ro/study-programmes/computer-science/',
  },
  {
    name: 'POLITEHNICA Bucharest', country: 'Romania',
    fields: ['computer_engineering', 'it'], programme: 'Internet of Things Engineering', year: '2026/27', currency: 'EUR', amount: 2600,
    url: 'https://fils.upb.ro/de/2026/09/08/gebuehren-fuer-das-studienjahr-2026-2027/',
    programmeUrl: 'https://international.upb.ro/admission/study-offers/program/internet-of-things-engineering',
  },
];

// These leads never enter the ranking or eligibility engine.
export function tuitionLeads(answers, options, convert) {
  if (answers.budget == null || answers.budget === '' || !answers.currency) return [];
  const ceiling = convert(Number(answers.budget), answers.currency);
  if (ceiling == null || ceiling < 0) return [];
  const historical = options.flatMap(option => {
    const old = option.facts?.tuition?.historical;
    const fee = old?.value;
    if (option.facts?.tuition?.status !== 'historical_reference' || fee?.period !== 'year'
      || option.discoveryPolicy !== 'explore' || option.entryPath === 'foundation' || !old.referenceSeason) return [];
    const url = option.sources?.find(source => old.sourceIds?.includes(source.key))?.url;
    if (!url || !/^https:\/\//.test(url)) return [];
    return [{ name: option.university, programme: option.name, country: option.country, region: option.region,
      fields: option.fields, language: option.language, amount: fee.amount, currency: fee.currency, year: old.referenceSeason, url, programmeUrl: url }];
  });
  const extra = affordableProgrammes.map(p => ({ fields: ['computer_science'], ...p, region: 'Europe', language: 'English' }));
  return [...extra, ...historical].flatMap(p => {
    if (answers.regions?.length && !answers.regions.includes(p.region)) return [];
    if (answers.field && !p.fields?.includes(answers.field)) return [];
    if (answers.language && answers.language.toLowerCase() !== p.language?.toLowerCase()) return [];
    const usd = convert(p.amount, p.currency);
    return usd != null && usd > 0 && usd <= ceiling ? [{ ...p, usd }] : [];
  }).sort((a,b) => a.usd - b.usd);
}
