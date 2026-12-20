import { convertCurrency, formatMoney, getDisplayCurrency, setDisplayCurrency } from './tuitionCurrency.js';

/** @typedef {{currency:string, amount:number, max?:number}} Quote */
/** @param {Quote} quote @param {string} target @param {string} language */
export function equivalent(quote, target, language) {
  if (quote.currency === target) return '';
  const low = convertCurrency(quote.amount, quote.currency, target);
  const high = quote.max == null ? low : convertCurrency(quote.max, quote.currency, target);
  if (low == null || high == null || high < low) return '';
  const start = formatMoney(low, target, language);
  const end = formatMoney(high, target, language);
  return '≈ ' + (start === end ? start : start + ' – ' + end);
}

// Static guides have no React runtime. Their original, sourced amounts stay in the HTML.
export function bindStaticCurrency() {
  const picker = document.querySelector('[data-currency-picker]');
  const select = picker?.querySelector('select');
  if (!(picker instanceof HTMLElement) || !select) return;
  const quotes = Array.from(document.querySelectorAll('[data-quote]')).map(el => ({
    el, quote: JSON.parse(el.getAttribute('data-quote') || '{}'),
  }));
  function update() {
    const target = getDisplayCurrency();
    select.value = target;
    for (const { el, quote } of quotes) el.textContent = equivalent(quote, target, document.documentElement.lang || 'en');
  }
  select.addEventListener('change', () => setDisplayCurrency(select.value));
  window.addEventListener('unimatch:currency', update);
  update();
  picker.hidden = false;
}
