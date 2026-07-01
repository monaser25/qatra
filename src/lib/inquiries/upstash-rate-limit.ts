/**
 * Upstash Redis rate limiter - fixed-window via REST API (no SDK dependency).
 *
 * Strategy: fixed-window counter stored in Upstash Redis.
 * Key format:  `rl:{scope}:{hashed_identifier}`  (identifier is pre-hashed by caller).
 *
 * Behavior:
 *   - Upstash env vars present   -> use Redis; on Redis error, fail CLOSED
 *     (i.e. treat as limited) with a server-side warning logged.
 *   - Upstash env vars missing   -> fall back to in-memory limiter (the
 *     existing `checkRateLimit` from `@/lib/rate-limit`).  This is documented
 *     as a local-dev / no-Redis fallback.  The fallback is NOT shared across
 *     serverless instances; it is per-process and resets on restart.
 *
 * Justification for "fail closed on Redis error":
 *   A malfunctioning rate limiter that allows unlimited submissions is worse
 *   than briefly blocking users.  Since the Turnstile check already guards
 *   the happy path, a transient Redis failure results in a temporary hard rate
 *   limit for all requests, which is the safer default for a public form.
 *
 * If you prefer "fail open on Redis error", flip `REDIS_FAIL_OPEN` to `true`
 * and document the decision; then a broken Redis just degrades to in-memory.
 */

import "server-only";

import { checkRateLimit, rateLimitKey } from "@/lib/rate-limit";

// Config

/** Set to true only if you intentionally want to fall back to in-memory on Redis errors. */
const REDIS_FAIL_OPEN = false;

export type RateLimitResult = {
  limited: boolean;
  remaining: number;
  resetAt: number;
  retryAfterMs: number;
};

// Internal helpers

function upstashConfigured(): boolean {
  return !!(
    process.env.UPSTASH_REDIS_REST_URL &&
    process.env.UPSTASH_REDIS_REST_TOKEN
  );
}

/**
 * Fixed-window counter in Upstash Redis.
 * Uses INCR + EXPIRE via the Upstash REST pipeline API.
 */
async function checkUpstash(
  key: string,
  limit: number,
  windowMs: number,
): Promise<RateLimitResult> {
  const url = process.env.UPSTASH_REDIS_REST_URL!;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN!;
  const windowSec = Math.ceil(windowMs / 1000);
  const redisKey = `rl:${key}`;

  // Pipeline: [INCR key, EXPIRE key windowSec NX]
  const pipeline = [
    ["INCR", redisKey],
    ["EXPIRE", redisKey, String(windowSec), "NX"],
  ];

  const res = await fetch(`${url}/pipeline`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(pipeline),
    signal: AbortSignal.timeout(3000),
  });

  if (!res.ok) {
    throw new Error(`Upstash HTTP ${res.status}`);
  }

  const results = (await res.json()) as Array<{ result: number | string }>;
  // INCR result is the new count.
  const count = Number(results[0]?.result ?? 1);

  const now = Date.now();
  // We don't have the exact window start, so estimate reset as windowMs from now.
  const resetAt = now + windowMs;

  if (count > limit) {
    return {
      limited: true,
      remaining: 0,
      resetAt,
      retryAfterMs: windowMs,
    };
  }

  return {
    limited: false,
    remaining: Math.max(0, limit - count),
    resetAt,
    retryAfterMs: windowMs,
  };
}

// Public API

/**
 * Check rate limit.  Falls back to in-memory if Upstash is not configured.
 * `identifier` should already be hashed/anonymized by the caller.
 */
export async function checkContactRateLimit(
  scope: string,
  identifier: string,
  options: { limit: number; windowMs: number },
): Promise<RateLimitResult> {
  const key = rateLimitKey(scope, identifier);

  if (!upstashConfigured()) {
    // No Upstash: fall back to in-memory limiter.
    console.warn(
      "[rate-limit] Upstash env vars not set - falling back to in-memory rate limiter (per-process, not shared).",
    );
    return checkRateLimit(key, options);
  }

  try {
    return await checkUpstash(key, options.limit, options.windowMs);
  } catch (err) {
    console.warn("[rate-limit] Upstash Redis error:", err);

    if (REDIS_FAIL_OPEN) {
      // Fail open: fall back to in-memory.
      return checkRateLimit(key, options);
    }

    // Fail closed: treat as rate-limited.
    const now = Date.now();
    return {
      limited: true,
      remaining: 0,
      resetAt: now + options.windowMs,
      retryAfterMs: options.windowMs,
    };
  }
}
