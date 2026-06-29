/**
 * Best-effort defense-in-depth rate limiter.
 *
 * This is intentionally small and dependency-free. It is per-process and
 * in-memory, so it resets on redeploy and is not shared across serverless
 * instances. Supabase Auth remains the authoritative server-side rate limiter;
 * this only reduces obvious repeated attempts before they reach Supabase.
 */

type RateLimitOptions = Readonly<{
  limit: number;
  windowMs: number;
}>;

type RateLimitBucket = {
  count: number;
  resetAt: number;
};

type RateLimitResult = Readonly<{
  limited: boolean;
  remaining: number;
  resetAt: number;
  retryAfterMs: number;
}>;

const buckets = new Map<string, RateLimitBucket>();
let lastPrunedAt = 0;

function pruneExpiredBuckets(now: number) {
  for (const [key, bucket] of buckets.entries()) {
    if (bucket.resetAt <= now) {
      buckets.delete(key);
    }
  }
  lastPrunedAt = now;
}

export function rateLimitKey(scope: string, identifier: string) {
  return `${scope}:${identifier || "unknown"}`;
}

export function checkRateLimit(
  key: string,
  { limit, windowMs }: RateLimitOptions,
): RateLimitResult {
  const now = Date.now();

  if (now - lastPrunedAt > windowMs) {
    pruneExpiredBuckets(now);
  }

  const existing = buckets.get(key);
  const bucket =
    existing && existing.resetAt > now
      ? existing
      : { count: 0, resetAt: now + windowMs };

  if (bucket.count >= limit) {
    buckets.set(key, bucket);
    return {
      limited: true,
      remaining: 0,
      resetAt: bucket.resetAt,
      retryAfterMs: bucket.resetAt - now,
    };
  }

  bucket.count += 1;
  buckets.set(key, bucket);

  return {
    limited: false,
    remaining: Math.max(0, limit - bucket.count),
    resetAt: bucket.resetAt,
    retryAfterMs: bucket.resetAt - now,
  };
}
