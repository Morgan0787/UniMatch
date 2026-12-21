import { toUsd, getDisplayCurrency, convertCurrency, formatMoney } from './tuitionCurrency.js';
import rates from './tuitionExchangeRates.json' with { type: 'json' };
import examples from './firstYearExamples.json' with { type: 'json' };

export const costFields = ['tuition', 'housing', 'food', 'transport', 'insurance', 'oneOff'];
export function displayEquivalent(amount, currency, language = 'en') {
  const target = getDisplayCurrency();
  if (target === currency) return '';
  const converted = convertCurrency(amount, currency, target);
  return converted == null ? '' : ' ≈ ' + formatMoney(converted, target, language);
}
export function calculatorPresets(rows) {
  return Object.fromEntries(rows.map(({ code, currency, tuition, living }) => {
    const estimate = code === 'bucharest'
      ? Math.round(living.months * (living.housingRON / rates.perEuro.RON +
        Object.values(living.monthlyEUR).reduce((sum, n) => sum + n, 0)))
      : (living.min + living.max) / 2;
    if (!Number.isFinite(estimate) || estimate < 0 || !Number.isFinite(tuition) || tuition < 0)
      throw Error('invalid_first_year_estimate');
    return [code, { currency, tuition, living: estimate }];
  }));
}
export const presets = calculatorPresets(examples);

/** Empty values remain unknown. */
export function calculateFirstYear(values) {
  const known = costFields.filter(key => values[key] !== '' && values[key] != null && Number.isFinite(Number(values[key])) && Number(values[key]) >= 0);
  const missing = costFields.filter(key => !known.includes(key));
  const subtotal = known.reduce((sum, key) => sum + Number(values[key]), 0);
  const aid = values.aidConfirmed && values.aid !== '' && values.aid != null && Number.isFinite(Number(values.aid)) && Number(values.aid) >= 0 ? Number(values.aid) : 0;
  return { subtotal, aid, net: Math.max(0, subtotal - aid), missing };
}

export function bindFirstYearCalculator(root) {
  const published = root.dataset.presets ? JSON.parse(root.dataset.presets) : presets;
  const field = name => root.elements.namedItem(name);
  const select = field('preset');
  const requested = new URLSearchParams(window.location.search).get('example');
  if (requested) select.value = Object.hasOwn(published, requested) ? requested : 'manual';
  let currency = 'GBP';
  let current = '';
  const update = () => {
    const preset = published[select.value];
    if (current !== select.value) {
      current = select.value;
      currency = preset?.currency || 'USD';
      root.querySelector('[data-edit]').open = !preset;
      field('tuition').value = preset?.tuition ?? '';
      field('living').value = preset?.living ?? '';
      for (const key of ['housing', 'food', 'transport', 'insurance', 'oneOff', 'aid']) field(key).value = '';
      field('aidConfirmed').checked = false;
      root.querySelector('[data-currency]').textContent = currency;
      root.querySelector('[data-living]').hidden = !preset;
      root.querySelector('[data-manual]').hidden = Boolean(preset);
      root.querySelectorAll('[data-source]').forEach(el => { el.hidden = el.dataset.source !== select.value; });
    }
    const values = Object.fromEntries(costFields.map(key => [key, field(key).value]));
    values.aid = field('aid').value;
    values.aidConfirmed = field('aidConfirmed').checked;
    if (preset) {
      for (const key of ['housing', 'food', 'transport', 'insurance', 'oneOff']) values[key] = '';
      values.oneOff = field('oneOff').value;
    }
    const invalid = Array.from(root.querySelectorAll('input[type=number]')).some(input => !input.validity.valid);
    const result = calculateFirstYear(values);
    const living = preset && field('living').value !== '' && Number(field('living').value) >= 0 ? Number(field('living').value) : 0;
    const net = Math.max(0, result.subtotal + living - result.aid);
    const format = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency, maximumFractionDigits: 2 }).format(amount);
    root.querySelector('[data-total]').textContent = format(net) + displayEquivalent(net, currency, document.documentElement.lang || 'en');
    const breakdown = root.querySelector('[data-breakdown]');
    breakdown.textContent = preset && !invalid && values.tuition !== '' && field('living').value !== ''
      ? [field('tuition').dataset.label + ' ' + format(Number(values.tuition)),
        field('living').dataset.label + ' ' + format(living)].join(' · ')
      : '';
    const missing = preset ? [
      ...(values.tuition === '' ? [field('tuition').dataset.label] : []),
      ...(field('living').value === '' ? [field('living').dataset.label] : []),
      ...(values.oneOff === '' ? [field('oneOff').dataset.label] : []),
    ] : result.missing.map(key => field(key).dataset.label);
    root.querySelector('[data-missing]').textContent = missing.length ? root.dataset.missing + ' — ' + missing.join(', ').toLowerCase() : root.dataset.complete;
    const link = root.querySelector('[data-catalog]');
    const url = new URL(link.dataset.base, 'https://example.com');
    const tuition = values.tuition === '' ? null : toUsd(Number(values.tuition), currency);
    if (tuition != null) url.searchParams.set('filters', JSON.stringify({ budget: Number(tuition.toFixed(2)), budgetCurrency: 'USD' }));
    if (invalid) {
      root.querySelector('[data-total]').textContent = '—';
      root.querySelector('[data-missing]').textContent = document.documentElement.lang === 'ru' ? 'Введите суммы от нуля и выше' : 'Enter non-negative amounts';
    }
    link.hidden = invalid || tuition == null;
    link.setAttribute('href', url.pathname + url.search);
  };
  const submit = event => event.preventDefault();
  const links = root.closest('main')?.querySelectorAll('[data-budget-example]') || [];
  const choose = event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    select.value = event.currentTarget.dataset.budgetExample;
    update();
    select.focus({ preventScroll: true });
  };
  links.forEach(link => {
    link.hidden = false;
    link.addEventListener('click', choose);
  });
  root.addEventListener('input', update);
  root.addEventListener('change', update);
  root.addEventListener('submit', submit);
  window.addEventListener('unimatch:currency', update);
  update();
  return () => {
    links.forEach(link => link.removeEventListener('click', choose));
    root.removeEventListener('input', update);
    root.removeEventListener('change', update);
    root.removeEventListener('submit', submit);
    window.removeEventListener('unimatch:currency', update);
  };
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-first-year]').forEach(bindFirstYearCalculator);

export function semesterSearch(annual) {
  if (!Number.isSafeInteger(annual) || annual <= 0) return null;
  const filters = { country: 'Poland', degree: 'Bachelor', budget: annual, budgetCurrency: 'USD' };
  return '/Search?' + new URLSearchParams({ filters: JSON.stringify(filters) });
}

function bindSemester(root) {
  const field = name => root.querySelector('[name="' + name + '"]');
  const amounts = ['tuition', 'rent', 'months', 'extras'];
  const link = root.querySelector('[data-search]');
  function update() {
    const [tuition, rent, months, extras] = amounts.map(field);
    const valid = [tuition, rent, months].every(input => input.value !== '' && input.validity.valid)
      && extras.validity.valid;
    const sum = tuition.valueAsNumber + rent.valueAsNumber * months.valueAsNumber + Number(extras.value);
    const known = valid && Number.isFinite(sum);
    root.querySelector('[data-subtotal]').textContent = known
      ? sum.toLocaleString('en-US', { maximumFractionDigits: 2 }) + ' PLN' + displayEquivalent(sum, 'PLN', document.documentElement.lang || 'en') : '—';
    root.querySelector('[data-scope]').textContent = !known
      ? 'Enter non-negative costs and 1 to 12 whole months. Use zero for a fee waiver or free housing.'
      : extras.value === '' ? 'Tuition and rent only. Add meals, travel, insurance and other fees for the whole term.'
      : 'Includes tuition, rent and the other expenses you entered for this term.';
    const annual = field('annual');
    const href = semesterSearch(annual.valueAsNumber);
    root.querySelector('[data-limit-error]').textContent = !href && (annual.value || annual.validity.badInput)
      ? 'Enter a positive whole number of US dollars.' : '';
    link.hidden = !href;
    if (href) link.setAttribute('href', href);
    else link.removeAttribute('href');
  }
  root.addEventListener('input', update);
  const restore = () => {
    for (const name of amounts) field(name).value = field(name).defaultValue;
    update();
  };
  root.querySelector('[data-restore]').addEventListener('click', restore);
  window.addEventListener('unimatch:currency', update);
  update();
  root.hidden = false;
  return () => {
    root.removeEventListener('input', update);
    root.querySelector('[data-restore]').removeEventListener('click', restore);
    window.removeEventListener('unimatch:currency', update);
  };
}

if (typeof document !== 'undefined') document.querySelectorAll('[data-semester]').forEach(bindSemester);
