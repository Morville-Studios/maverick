/**
 * Appends or replaces a cache-busting query parameter on an asset or endpoint URL.
 * Special URIs (`data:`, `blob:`, `about:`, `javascript:`) are returned unchanged,
 * and URL hash fragments (`#...`) are preserved.
 *
 * @param url - Relative or absolute asset/endpoint URL.
 * @param token - Cache-busting version/build token (if omitted or empty, returns `url` unchanged).
 * @param paramName - Query parameter name (default `'v'`).
 */
export function appendCacheBust(url: string, token?: string | null, paramName = 'v'): string {
  if (!token) return url;
  if (/^(data|blob|about|javascript):/i.test(url)) return url;

  const hashIndex = url.indexOf('#');
  const base = hashIndex >= 0 ? url.slice(0, hashIndex) : url;
  const hash = hashIndex >= 0 ? url.slice(hashIndex) : '';

  const queryIndex = base.indexOf('?');
  const pathPart = queryIndex >= 0 ? base.slice(0, queryIndex) : base;
  const queryPart = queryIndex >= 0 ? base.slice(queryIndex + 1) : '';

  const encodedKey = encodeURIComponent(paramName);
  const encodedVal = encodeURIComponent(token);

  if (!queryPart) {
    return `${pathPart}?${encodedKey}=${encodedVal}${hash}`;
  }

  const pairs = queryPart.split('&').filter((p) => p.length > 0);
  let replaced = false;
  const updated = pairs.map((pair) => {
    const eq = pair.indexOf('=');
    const key = eq >= 0 ? pair.slice(0, eq) : pair;
    if (key === encodedKey || decodeURIComponent(key) === paramName) {
      replaced = true;
      return `${encodedKey}=${encodedVal}`;
    }
    return pair;
  });

  if (!replaced) {
    updated.push(`${encodedKey}=${encodedVal}`);
  }

  return `${pathPart}?${updated.join('&')}${hash}`;
}
