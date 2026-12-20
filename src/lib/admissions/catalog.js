import { adaptPublicCatalog } from './publicCatalog.js';

/** @type {{options:any[], institutions:any[], issues:{id:string,code:string}[], version:string}} */
export const EMPTY_CATALOG = Object.freeze({ options: [], institutions: [], issues: [], version: 'db-v1:unavailable' });
export const PUBLIC_CATALOG_SELECT = 'id,name,country,city,region,website,catalog:admission_requirements->unimatch_catalog_v1';
export const PUBLIC_CATALOG_LIMIT = 200;
export const PUBLIC_CATALOG_PAGE_SIZE = PUBLIC_CATALOG_LIMIT;

/** Public factual rows only. The caller supplies its existing anonymous client. */
export async function loadPublicCatalog(client, { signal = undefined, table = 'universities' } = {}) {
  const rows = [];
  const ids = new Set();
  let total;
  do {
    const start = rows.length;
    let request = client.from(table).select(PUBLIC_CATALOG_SELECT, { count: 'exact' })
      .eq('admission_requirements->unimatch_catalog_v1->>state', 'published')
      .order('id').range(start, start + PUBLIC_CATALOG_PAGE_SIZE - 1);
    if (signal) request = request.abortSignal(signal);
    const { data, error, count } = await request;
    if (error) throw new Error('catalog_read_failed');
    if (!Number.isSafeInteger(count) || count < 0 || (total !== undefined && count !== total)
      || !Array.isArray(data) || data.length !== Math.min(PUBLIC_CATALOG_PAGE_SIZE, count - start)) {
      throw new Error('catalog_incomplete');
    }
    total = count;
    for (const row of data) {
      if (!row || typeof row.id !== 'string' || !row.id || ids.has(row.id)) throw new Error('catalog_incomplete');
      ids.add(row.id);
      rows.push(row);
    }
  } while (rows.length < total);
  const adapted = adaptPublicCatalog(rows);
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(adapted.version));
  adapted.version = `db-v1:${Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('')}`;
  return adapted;
}
