const CONTROL_CHARS = /[\u0000-\u001F\u007F]/;

/**
 * Return a normalized http(s) URL string, or null for unsafe/invalid schemes.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
export function toSafeExternalUrl(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || CONTROL_CHARS.test(trimmed)) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') return null;
    return parsed.href;
  } catch {
    return null;
  }
}

/**
 * Return a safe link target allowing either a single-slash app path or http(s) URL.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
export function toSafeHref(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || CONTROL_CHARS.test(trimmed)) return null;
  if (trimmed.startsWith('/')) {
    if (trimmed.startsWith('//') || trimmed.includes('\\')) return null;
    try {
      const parsed = new URL(trimmed, 'https://unimatch.local');
      if (parsed.origin !== 'https://unimatch.local') return null;
      return `${parsed.pathname}${parsed.search}${parsed.hash}`;
    } catch {
      return null;
    }
  }
  return toSafeExternalUrl(trimmed);
}

/**
 * Return a safe mailto URL for a plain email address, or null if malformed.
 *
 * @param {unknown} value
 * @returns {string | null}
 */
export function toSafeMailto(value) {
  if (typeof value !== 'string') return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 254 || CONTROL_CHARS.test(trimmed)) return null;
  if (!/^[^\s@?#]+@[^\s@?#]+\.[^\s@?#]+$/.test(trimmed)) return null;
  return `mailto:${trimmed}`;
}
