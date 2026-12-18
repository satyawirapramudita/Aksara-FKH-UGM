'use client';

type CacheEntry<T = any> = {
  data: T;
  expiresAt: number;
};

const responseCache = new Map<string, CacheEntry>();
const inFlightRequests = new Map<string, Promise<any>>();

/**
 * Lightweight client-side JSON fetcher with in-flight request deduplication
 * and short-lived TTL caching (SWR-style) for Admin & Seller portal dashboards.
 *
 * @param url API endpoint URL
 * @param options Optional TTL (default 20s) and `force` bypass flag
 */
export async function cachedFetchJson<T = any>(
  url: string,
  options?: { ttlMs?: number; force?: boolean; signal?: AbortSignal }
): Promise<T> {
  const ttlMs = options?.ttlMs ?? 20_000;
  const force = options?.force ?? false;
  const now = Date.now();

  if (!force) {
    const cached = responseCache.get(url);
    if (cached && cached.expiresAt > now) {
      return cached.data as T;
    }
    const existing = inFlightRequests.get(url);
    if (existing) {
      return existing as Promise<T>;
    }
  }

  const reqPromise = (async () => {
    const res = await fetch(url, { signal: options?.signal });
    const json = await res.json();
    if (!res.ok) {
      throw new Error(json?.error || `Request failed (${res.status})`);
    }
    responseCache.set(url, { data: json, expiresAt: Date.now() + ttlMs });
    return json as T;
  })();

  inFlightRequests.set(url, reqPromise);
  try {
    return await reqPromise;
  } finally {
    inFlightRequests.delete(url);
  }
}

/**
 * Invalidates cached client responses matching a URL prefix after mutations.
 */
export function invalidateClientCache(urlPrefix?: string) {
  if (!urlPrefix) {
    responseCache.clear();
    return;
  }
  for (const key of responseCache.keys()) {
    if (key.startsWith(urlPrefix)) {
      responseCache.delete(key);
    }
  }
}
