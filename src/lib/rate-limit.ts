import "server-only";

/**
 * Fixed-window rate limiter kept in process memory. Good enough for a single
 * server; swap the store for Redis when the app runs on several instances.
 */
type Window = { count: number; resetAt: number };

const windows = new Map<string, Window>();
let lastSweep = Date.now();

function sweep(now: number) {
  if (now - lastSweep < 60_000) return;
  lastSweep = now;
  for (const [key, w] of windows) if (w.resetAt <= now) windows.delete(key);
}

/** `retryAfterSeconds` is 0 when the hit is allowed. (Not a union: the root tsconfig is non-strict and can't narrow it.) */
export type RateLimitResult = { ok: boolean; retryAfterSeconds: number };

/**
 * Counts one hit for `key` and tells whether it is within `limit` hits per
 * `windowSeconds`.
 */
export function rateLimit(key: string, limit: number, windowSeconds: number): RateLimitResult {
  const now = Date.now();
  sweep(now);
  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowSeconds * 1000 });
    return { ok: true, retryAfterSeconds: 0 };
  }
  current.count += 1;
  if (current.count > limit) {
    return { ok: false, retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000) };
  }
  return { ok: true, retryAfterSeconds: 0 };
}

/** Clears a key, e.g. after a successful login. */
export function resetRateLimit(key: string) {
  windows.delete(key);
}

/** "Too many attempts" message for a failed rate limit. */
export function rateLimitMessage(result: { retryAfterSeconds: number }): string {
  const minutes = Math.ceil(result.retryAfterSeconds / 60);
  return `Too many attempts. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
}
