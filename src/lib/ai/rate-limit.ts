export interface RateLimitCheckResult {
  readonly allowed: boolean;
  readonly remaining: number;
  readonly retryAfterSeconds: number;
}

const RATE_LIMIT_STORE_KEY = Symbol.for('bandwatch.ipRateLimitStore');
const MAX_TRACKED_KEYS = 2_000;

type GlobalWithRateLimit = typeof globalThis & {
  [RATE_LIMIT_STORE_KEY]?: Map<string, number[]>;
};

function getStore(): Map<string, number[]> {
  const g = globalThis as GlobalWithRateLimit;
  if (!g[RATE_LIMIT_STORE_KEY]) {
    g[RATE_LIMIT_STORE_KEY] = new Map<string, number[]>();
  }
  return g[RATE_LIMIT_STORE_KEY];
}

export function checkIpRateLimit(params: {
  readonly bucket: string;
  readonly ipHash: string;
  readonly maxRequests: number;
  readonly windowMs: number;
  readonly nowMs?: number;
}): RateLimitCheckResult {
  const store = getStore();
  const nowMs = params.nowMs ?? Date.now();
  const cutoffMs = nowMs - params.windowMs;
  const key = `${params.bucket}:${params.ipHash}`;

  if (store.size > MAX_TRACKED_KEYS) {
    for (const [entryKey, timestamps] of store.entries()) {
      const fresh = timestamps.filter((ts) => ts >= cutoffMs);
      if (fresh.length === 0) {
        store.delete(entryKey);
      } else {
        store.set(entryKey, fresh);
      }
    }
  }

  const existing = store.get(key) ?? [];
  const recent = existing.filter((ts) => ts >= cutoffMs);

  if (recent.length >= params.maxRequests) {
    store.set(key, recent);
    const oldest = recent[0] ?? nowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + params.windowMs - nowMs) / 1000));
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
    };
  }

  recent.push(nowMs);
  store.set(key, recent);

  return {
    allowed: true,
    remaining: Math.max(0, params.maxRequests - recent.length),
    retryAfterSeconds: 0,
  };
}

export function resetIpRateLimitStore(): void {
  getStore().clear();
}
