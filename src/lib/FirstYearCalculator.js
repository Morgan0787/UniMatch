import { createElement as h, useEffect, useRef } from 'react';
import { bindFirstYearCalculator, presets } from './firstYearCosts.js';

import { costScope } from './costScope.js';
import rows from './firstYearExamples.json' with { type: 'json' };

const copy = {
  en: { title: 'Estimate your first year', intro: 'Choose a university example to see an estimate immediately. Adjust the amounts if you have your own quotes.', city: 'Starting example', manual: 'Custom budget', labels: ['Tuition', 'Housing', 'Food', 'Transport', 'Insurance', 'Additional one-off costs'], living: 'Living costs (combined)', aid: 'First-year financial aid', confirmed: 'Aid is confirmed', total: 'Estimated first-year cost', missing: 'Still to check', complete: 'All categories entered.', catalog: 'Find programmes within my tuition budget', sources: ['Bristol · 2027 tuition, academic-year living estimate £14,000–£15,000 including housing.', 'Manchester · 2027 tuition, 2026/27 living estimate £15,030 including £8,290 housing for 41 weeks and £6,740 other costs.', 'Dublin · 2027/28 non-EU tuition, living estimate €19,937–€29,050 including flights, insurance and immigration.'] },
  ru: { title: 'Оцените расходы первого года', intro: 'Выберите пример вуза, чтобы сразу увидеть оценку. При наличии своих цен измените суммы.', city: 'Пример расчёта', manual: 'Свой бюджет', labels: ['Обучение', 'Жильё', 'Питание', 'Транспорт', 'Страховка', 'Дополнительные разовые расходы'], living: 'Жизнь за учебный год', aid: 'Помощь на первый год', confirmed: 'Помощь подтверждена', total: 'Оценка на первый год', missing: 'Нужно уточнить', complete: 'Все категории заполнены.', catalog: 'Подобрать программы по бюджету обучения', sources: ['Бристоль · обучение 2027, жизнь в учебный год £14 000–£15 000 с жильём.', 'Манчестер · обучение 2027, жизнь 2026/27 £15 030, включая жильё £8 290 на 41 неделю и прочие расходы £6 740.', 'Дублин · обучение 2027/28 для студентов вне ЕС, жизнь €19 937–€29 050 с перелётами, страховкой и иммиграционными сборами.'] },
};
const sources = [
  ['bristol', 'https://www.uwe.ac.uk/courses/fees'],
  ['manchester', 'https://www.manchester.ac.uk/study/undergraduate/fees-and-funding/cost-of-living/'],
  ['dublin', 'https://www.tcd.ie/study/international/welcome/cost-of-living/'],
];

export function FirstYearCalculator({ language = 'en', standalone = false, examples = presets }) {
  const c = copy[language] || copy.en;
  const form = useRef(null);
  useEffect(() => {
    if (!standalone && form.current) return bindFirstYearCalculator(form.current);
  }, [standalone]);
  const input = (name, label) => h('label', { key: name }, label,
    h('input', { name, type: 'number', min: 0, step: 'any', defaultValue: name === 'tuition' ? examples.bucharest.tuition : name === 'living' ? examples.bucharest.living : undefined, inputMode: 'decimal', 'data-label': label }));
  return h('section', { id: 'calculator', className: 'first-year-calculator' },
    h('h2', null, c.title), h('p', null, c.intro),
    h('form', { ref: form, 'data-first-year': '', 'data-presets': JSON.stringify(examples), 'data-missing': c.missing, 'data-complete': c.complete },
      h('label', null, c.city, h('select', { name: 'preset', defaultValue: 'bucharest' },
        ['POLITEHNICA Bucharest', 'Trinity College Dublin', 'UWE Bristol', 'University of Manchester', 'University of Debrecen', 'University of Pécs', c.manual].map((label, i) =>
          h('option', { key: label, value: ['bucharest', 'dublin', 'bristol', 'manchester', 'debrecen', 'pecs', 'manual'][i] }, label)))),
      h('div', { className: 'first-year-estimate', 'aria-live': 'polite' },
        h('span', null, c.total), h('strong', { 'data-total': '' }, '€' + (examples.bucharest.tuition + examples.bucharest.living).toLocaleString('en-GB')),
        h('small', { 'data-breakdown': '' }),
        h('small', { 'data-missing': '' }, c.missing)),
      h('div', { 'data-source': 'bucharest' },
        h('p', null, language === 'ru'
          ? 'Бухарест, 2026/27. Первый курс бакалавриата FILS для студентов из-за пределов ЕС, оплачивающих учёбу самостоятельно. Включены 9 месяцев жизни с октября по июнь. Лето и перелёт посчитайте отдельно.'
          : 'Bucharest, 2026/27. First-year FILS bachelor’s student from outside the EU paying their own fees. Includes 9 months from October to June. Budget separately for summer and flights.'),
        h('p', null, language === 'ru'
          ? 'В месяц ≈ €765. Место в общей комнате при заселении — 560 леев (≈ €105), питание — €300, проезд — €30, книги и связь — €30, досуг и прочее — €300. Оценка по курсу от 20.11.2026.'
          : 'About €765 per month. A shared room if allocated costs 560 lei (≈ €105) per person, food €300, travel €30, books and phone €30, leisure and other costs €300. Exchange rate dated 20 November 2026.'),
        h('a', { href: 'https://fils.upb.ro/ro/2026/09/08/taxe-pentru-anul-universitar-2026-2027/' }, language === 'ru' ? 'Обучение' : 'Tuition'), ' · ',
        h('a', { href: 'https://fsa.upb.ro/wp-content/uploads/2026/09/anexa-1-anunt-cazare-2026-tarife-straini.pdf' }, language === 'ru' ? 'Общежитие (CPV)' : 'Housing (CPV)'), ' · ',
        h('a', { href: 'https://apply.upb.ro/assets/guide/2026/practical-guide-en.pdf#page=9' }, language === 'ru' ? 'Расходы' : 'Living costs')),
      ...rows.filter(row => ['debrecen', 'pecs'].includes(row.code)).map(row =>
        h('p', { key: row.code, 'data-source': row.code, hidden: true },
          costScope(row, language), ' ',
          h('a', { href: row.sources[0] }, language === 'ru' ? 'Тарифы' : 'Fees'), ' · ',
          h('a', { href: row.sources[1] }, language === 'ru' ? 'Расходы на жизнь' : 'Living costs'))),
      h('p', { 'data-source': 'manchester', hidden: true }, language === 'ru'
        ? 'В £15 030 уже входят жильё £8 290, продукты £2 500, еда навынос £510, транспорт £700 и прочие расходы £3 030 за 41 неделю.'
        : 'The 41-week estimate includes £8,290 for housing, £2,500 for groceries, £510 for takeaways, £700 for travel and £3,030 for other expenses.'),
      h('p', { 'data-source': 'dublin', hidden: true }, language === 'ru'
        ? 'В расчёт уже входят питание (€3 000–5 000 за год), транспорт (€1 000), жильё и страховка. Добавлять их снова не нужно.'
        : 'The estimate includes meals (€3,000–5,000 per year), commuting (€1,000), housing and insurance. Count them only once.'),
      h('p', { 'data-source': 'bristol', hidden: true }, language === 'ru'
        ? 'UWE оценивает жильё, счета, еду и транспорт вместе в £14 000–15 000 за учебный год. Для расчёта взята середина диапазона.'
        : 'UWE estimates £14,000–15,000 per academic year for housing, bills, food and travel combined. This example uses the midpoint.'),
      h('p', null, language === 'ru' ? 'Валюта расчёта' : 'Calculation currency', ' · ', h('strong', { 'data-currency': '' }, 'EUR')),
      h('p', null, language === 'ru' ? 'В каталог передаётся только стоимость обучения в USD по курсу от 20.11.2026.' : 'Only tuition goes to the catalogue, in USD at the 20 November 2026 reference rate.'),
      h('details', { 'data-edit': '' }, h('summary', null, language === 'ru' ? 'Изменить суммы или добавить стипендию' : 'Adjust costs or add a scholarship'),
      h('div', { className: 'first-year-fields' }, input('tuition', c.labels[0]),
        h('div', { 'data-living': '' }, input('living', c.living)),
        h('div', { 'data-manual': '', hidden: true }, ...['housing', 'food', 'transport', 'insurance'].map((key, i) => input(key, c.labels[i + 1]))),
        input('oneOff', c.labels[5]), input('aid', c.aid)),
      h('label', { className: 'first-year-check' }, h('input', { type: 'checkbox', name: 'aidConfirmed' }), c.confirmed)),

      ...sources.map(([key, href], i) => h('p', { key, 'data-source': key, hidden: true }, c.sources[i], ' ', h('a', { href }, language === 'ru' ? 'Источник' : 'Source'))),
      h('a', { 'data-catalog': '', 'data-base': language === 'ru' ? '/ru/Search' : '/Search', href: language === 'ru' ? '/ru/Search' : '/Search' }, c.catalog)));
}
