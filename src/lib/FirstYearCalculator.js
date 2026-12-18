import { createElement as h, useEffect, useRef } from 'react';
import { bindFirstYearCalculator } from './firstYearCosts.js';

const copy = {
  en: { title: 'First-year cost calculator', intro: 'Enter annual totals in USD. Count each expense once. Leave unknown costs blank, or enter 0 if none. Include deposits and fees only if they are not already included.', labels: ['Tuition', 'Housing', 'Food', 'Transport', 'Insurance', 'One-off expenses'], aid: 'Financial aid for the first year', confirmed: 'Aid is confirmed', total: 'Known costs after confirmed aid', missing: 'Still to estimate', complete: 'All expense categories entered.', catalog: 'Find programmes within my tuition budget' },
  ru: { title: 'Калькулятор первого года', intro: 'Введите годовые суммы в долларах США. Учитывайте каждый расход один раз. Неизвестные суммы оставьте пустыми, при отсутствии расходов введите 0. Залоги и сборы добавляйте отдельно, только если они ещё не учтены.', labels: ['Обучение', 'Жильё', 'Питание', 'Транспорт', 'Страховка', 'Разовые расходы'], aid: 'Помощь на первый год', confirmed: 'Помощь подтверждена', total: 'Известные расходы с учётом подтверждённой помощи', missing: 'Нужно уточнить', complete: 'Все категории расходов заполнены.', catalog: 'Подобрать программы по бюджету обучения' },
};

export function FirstYearCalculator({ language = 'en', standalone = false }) {
  const c = copy[language] || copy.en;
  const form = useRef(null);
  useEffect(() => {
    if (!standalone && form.current) return bindFirstYearCalculator(form.current);
  }, [standalone]);
  const fields = ['tuition', 'housing', 'food', 'transport', 'insurance', 'oneOff'];
  const input = (name, label) => h('label', { key: name }, label,
    h('input', { name, type: 'number', min: 0, step: 'any', inputMode: 'decimal', 'data-label': label }));
  return h('section', { id: 'calculator', className: 'first-year-calculator' },
    h('h2', null, c.title), h('p', null, c.intro),
    h('form', { ref: form, 'data-first-year': '', 'data-missing': c.missing, 'data-complete': c.complete },
      h('div', { className: 'first-year-fields' }, fields.map((name, i) => input(name, c.labels[i])), input('aid', c.aid)),
      h('label', { className: 'first-year-check' }, h('input', { type: 'checkbox', name: 'aidConfirmed' }), c.confirmed),
      h('div', { 'aria-live': 'polite' }, h('p', null, c.total, ' · ', h('strong', { 'data-total': '' }, '$0.00')),
        h('p', { 'data-missing': '' }, c.missing)),
      h('a', { 'data-catalog': '', 'data-base': language === 'ru' ? '/ru/Search' : '/Search', href: language === 'ru' ? '/ru/Search' : '/Search' }, c.catalog)));
}
