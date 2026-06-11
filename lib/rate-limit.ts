/**
 * Tiny in-memory token bucket for authenticated API routes.
 *
 * Per-lambda state (a module-level Map), so on serverless it resets when an
 * instance is recycled and isn't shared across instances. That's acceptable
 * here: these endpoints are auth-gated and low-risk; the goal is to blunt a
 * single client hammering export/share, not to enforce a global quota. Keeps
 * us on the free tier (no Redis/Upstash dependency).
 */

type Bucket = { count: number; resetAt: number }

const buckets = new Map<string, Bucket>()

export type RateResult = { ok: boolean; retryAfter: number }

export function rateLimit(
  key: string,
  limit = 5,
  windowMs = 60_000,
): RateResult {
  const now = Date.now()

  // Opportunistic prune so the Map can't grow unbounded across many users.
  if (buckets.size > 5000) {
    for (const [k, b] of buckets) if (now >= b.resetAt) buckets.delete(k)
  }

  const b = buckets.get(key)
  if (!b || now >= b.resetAt) {
    buckets.set(key, { count: 1, resetAt: now + windowMs })
    return { ok: true, retryAfter: 0 }
  }
  if (b.count >= limit) {
    return { ok: false, retryAfter: Math.ceil((b.resetAt - now) / 1000) }
  }
  b.count += 1
  return { ok: true, retryAfter: 0 }
}
