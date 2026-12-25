import { increment } from '#infrastructure/metrics.js';

export function createDocumentCache({ limit = 100, ttl = 15 * 60 * 1000, now = Date.now } = {}) {
  const entries = new Map();
  return async (key, load) => {
    const cached = entries.get(key);
    entries.delete(key);
    if (cached && cached.until > now()) {
      increment('cache_hits');
      entries.set(key, cached);
      return cached.promise;
    }
    const entry = { promise: Promise.resolve().then(load), until: now() + ttl };
    entries.set(key, entry);
    if (entries.size > limit) entries.delete(entries.keys().next().value);
    let result;
    try {
      result = await entry.promise;
      return result;
    } finally {
      if (result?.status !== 'SUCCESS' && entries.get(key) === entry) entries.delete(key);
    }
  };
}
