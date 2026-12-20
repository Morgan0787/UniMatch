import { formatDisplayUsd, toUsd } from './tuitionCurrency.js';

/** Legacy tuition fields contain annual amounts in EUR. */
export function legacyTuitionPresentation(minimum, maximum, language = 'en') {
  const lowUsd = toUsd(minimum, 'EUR');
  const highUsd = maximum == null ? null : toUsd(maximum, 'EUR');
  if (lowUsd == null || (maximum != null && highUsd == null)) return null;

  const low = formatDisplayUsd(lowUsd, language);
  const high = highUsd == null ? null : formatDisplayUsd(highUsd, language);
  return high && high !== low ? `${low}–${high}` : low;
}
