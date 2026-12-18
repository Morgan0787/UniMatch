export const costFields = ['tuition', 'housing', 'food', 'transport', 'insurance', 'oneOff'];

/** Values are first-year totals in USD. Empty values remain unknown. */
export function calculateFirstYear(values) {
  const known = costFields.filter(key => values[key] !== '' && values[key] != null && Number.isFinite(Number(values[key])) && Number(values[key]) >= 0);
  const missing = costFields.filter(key => !known.includes(key));
  const subtotal = known.reduce((sum, key) => sum + Number(values[key]), 0);
  const aid = values.aidConfirmed && values.aid !== '' && values.aid != null && Number.isFinite(Number(values.aid)) && Number(values.aid) >= 0 ? Number(values.aid) : 0;
  return { subtotal, aid, net: Math.max(0, subtotal - aid), missing };
}

export function bindFirstYearCalculator(root) {
  const update = () => {
    const values = Object.fromEntries(costFields.map(key => [key, root.elements.namedItem(key).value]));
    values.aid = root.elements.namedItem('aid').value;
    values.aidConfirmed = root.elements.namedItem('aidConfirmed').checked;
    const result = calculateFirstYear(values);
    const format = amount => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(amount);
    root.querySelector('[data-total]').textContent = format(result.net);
    root.querySelector('[data-missing]').textContent = result.missing.length
      ? root.dataset.missing + ' ' + result.missing.map(key => root.querySelector('[name="' + key + '"]').dataset.label).join(', ')
      : root.dataset.complete;
    const link = root.querySelector('[data-catalog]');
    const url = new URL(link.dataset.base, 'https://example.com');
    const tuition = values.tuition;
    if (tuition !== '' && Number.isFinite(Number(tuition)) && Number(tuition) >= 0) url.searchParams.set('filters', JSON.stringify({ budget: Number(tuition), budgetCurrency: 'USD' }));
    link.setAttribute('href', url.pathname + url.search);
  };
  const submit = event => event.preventDefault();
  root.addEventListener('input', update);
  root.addEventListener('submit', submit);
  update();
  return () => { root.removeEventListener('input', update); root.removeEventListener('submit', submit); };
}

if (typeof document !== 'undefined') {
  document.querySelectorAll('[data-first-year]').forEach(bindFirstYearCalculator);
}
