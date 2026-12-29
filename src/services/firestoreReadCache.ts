/**
 * Lightweight in-memory TTL cache + in-flight request deduplicator for Firestore reads.
 * Reduces redundant read units across React StrictMode mounts, route switches, and
 * repeated document-page lookups while automatically invalidating on mutations.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const cacheStore = new Map<string, CacheEntry<unknown>>();
const inFlightStore = new Map<string, Promise<unknown>>();

export const READ_CACHE_TTL = {
  catalog: 5 * 60 * 1000, // 5 minutes for classes, subjects, years, textbooks, units, lessons
  documents: 3 * 60 * 1000, // 3 minutes for documents list & analyses
  documentPages: 15 * 60 * 1000, // 15 minutes for large extracted page/image arrays
};

export async function cachedRead<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const existing = cacheStore.get(key) as CacheEntry<T> | undefined;
  if (existing && existing.expiresAt > now) {
    return existing.value;
  }

  const pending = inFlightStore.get(key) as Promise<T> | undefined;
  if (pending) {
    return pending;
  }

  const promise = fetcher()
    .then((result) => {
      cacheStore.set(key, { value: result, expiresAt: Date.now() + ttlMs });
      return result;
    })
    .finally(() => {
      inFlightStore.delete(key);
    });

  inFlightStore.set(key, promise);
  return promise;
}

export function invalidateReadCache(...prefixes: string[]): void {
  if (prefixes.length === 0) {
    cacheStore.clear();
    return;
  }
  for (const key of Array.from(cacheStore.keys())) {
    if (prefixes.some((prefix) => key === prefix || key.startsWith(`${prefix}:`))) {
      cacheStore.delete(key);
    }
  }
}
