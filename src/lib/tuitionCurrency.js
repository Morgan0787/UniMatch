import referenceRates from './tuitionExchangeRates.json' with { type: 'json' };

export const displayCurrencies = ['USD', 'EUR', 'GBP', 'PLN', 'CAD', 'AUD', 'CHF', 'CNY', 'JPY', 'KRW', 'INR', 'TRY'];
export const rateDate = referenceRates.date;
const preference = 'unimatch-display-currency';
let selected;
export function getDisplayCurrency() {
  if (typeof window === 'undefined') return 'USD';
  if (!selected) {
    let stored;
    try { stored = window.localStorage.getItem(preference); } catch { /* private browsing */ }
    selected = displayCurrencies.includes(stored) ? stored : 'USD';
  }
  return selected;
}

/** @param {string} currency */
export function setDisplayCurrency(currency) {
  if (typeof window === 'undefined' || !displayCurrencies.includes(currency)) return;
  selected = currency;
  try { window.localStorage.setItem(preference, currency); } catch { /* Use the in-memory choice. */ }
  window.dispatchEvent(new Event('unimatch:currency'));
}

/** @param {number} amount @param {string} from @param {string} to @returns {number | null} */
export function convertCurrency(amount, from, to) {
  const rates = referenceRates.perEuro;
  if (!Number.isFinite(amount) || amount < 0 || !Object.hasOwn(rates, from) || !Object.hasOwn(rates, to)) return null;
  const converted = amount * (rates[to] / rates[from]);
  return Number.isFinite(converted) ? converted : null;
}

/** @param {number} amount @param {string} currency @param {string} [language] */
export function formatMoney(amount, currency, language = 'en') {
  return new Intl.NumberFormat(language, { style: 'currency', currency,
    currencyDisplay: ['USD', 'EUR', 'GBP'].includes(currency) ? 'narrowSymbol' : 'code',
    maximumFractionDigits: 0 }).format(amount);
}

/** @param {number} amount @param {string} [language] */
export function formatDisplayUsd(amount, language = 'en') {
  const target = getDisplayCurrency();
  const converted = convertCurrency(amount, 'USD', target);
  return converted == null ? '—' : formatMoney(converted, target, language);
}

/** @param {number} amount @param {string} currency @returns {number | null} */
export function toUsd(amount, currency) {
  return convertCurrency(amount, currency, 'USD');
}

/** @param {number} amount @param {string} [language] */
export function formatUsd(amount, language = 'en') {
  return formatMoney(amount, 'USD', language);
}
