import { createElement as h, useSyncExternalStore } from 'react';
import { displayCurrencies, getDisplayCurrency, setDisplayCurrency, rateDate } from '../lib/tuitionCurrency.js';

function subscribe(notify) {
  window.addEventListener('unimatch:currency', notify);
  return () => window.removeEventListener('unimatch:currency', notify);
}
export function useDisplayCurrency() {
  return useSyncExternalStore(subscribe, getDisplayCurrency, () => 'USD');
}

export function CurrencyPicker({ language = 'en', className = '', standalone = false }) {
  const currency = useDisplayCurrency();
  const [label, dateLabel] = ({
    en: ['Show prices in', 'ECB rates'],
    ru: ['Цены в', 'Курс ЕЦБ'],
    uz: ['Narxlar', 'ECB kursi'],
  })[language] || ['Show prices in', 'ECB rates'];
  return h('label', { className: 'um-currency ' + className, hidden: standalone, 'data-currency-picker': '' },
    h('span', null, label),
    h('select', { value: currency, 'aria-label': label, onChange: e => setDisplayCurrency(e.target.value) },
      displayCurrencies.map(code => h('option', { key: code, value: code }, code))),
    h('small', null, dateLabel + ' · ' + rateDate));
}
