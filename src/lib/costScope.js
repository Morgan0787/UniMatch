// Editorial translations are tied to reviewed examples in firstYearExamples.json.
const ru = {
  debrecen: 'Computer Science Engineering BSc, 2027/28. По $800 в месяц за 12 месяцев, включая совместную аренду. Сверх суммы — $150 за заявку и $350 за экзамен.',
  pecs: 'Business Administration and Management BSc для студентов из-за пределов ЕС. Два семестра по €2 750 при неизменном тарифе. По €700 в месяц за 12 месяцев с жильём. Ещё €150 за заявку.',
  bristol: 'Computer Science, набор 2027 года. Международный тариф и расходы за учебный год с жильём средней цены.',
  manchester: 'Computer Science, международный тариф 2027 года. Расходы на жизнь за 41 неделю по оценке 2026/27.',
};

export function costScope(row, language) {
  return language === 'ru' && ru[row.code] || row.scope;
}
