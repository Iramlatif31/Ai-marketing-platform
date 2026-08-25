import { RateLimitedError } from "@/modules/auth/errors";

type Bucket = { count: number; resetAt: number };

/**
 * In-memory fixed-window rate limiter. Good enough for a single Node.js
 * instance; a multi-instance/edge deployment would need a shared store
 * (e.g. Redis) behind this same interface instead.
 */
const buckets = new Map<string, Bucket>();

function sweepExpired(now: number) {
  if (buckets.size < 10_000) return;
  for (const [key, bucket] of buckets) {
    if (bucket.resetAt <= now) buckets.delete(key);
  }
}

export function checkRateLimit(key: string, opts: { max: number; windowMs: number }): void {
  const now = Date.now();
  sweepExpired(now);

  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt <= now) {
    buckets.set(key, { count: 1, resetAt: now + opts.windowMs });
    return;
  }

  if (bucket.count >= opts.max) {
    throw new RateLimitedError(Math.ceil((bucket.resetAt - now) / 1000));
  }

  bucket.count += 1;
}
