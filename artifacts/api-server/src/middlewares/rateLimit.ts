import type { Request, Response, NextFunction } from "express";

interface Bucket {
  count: number;
  resetAt: number;
}

/**
 * Lightweight in-memory sliding-window rate limiter keyed by authenticated userId
 * (when present) or client IP. Automatically prunes expired buckets to avoid memory growth.
 */
export function createRateLimiter(options: {
  windowMs: number;
  max: number;
  label?: string;
}) {
  const buckets = new Map<string, Bucket>();
  const { windowMs, max, label = "rate_limit" } = options;

  return (req: Request, res: Response, next: NextFunction): void => {
    const now = Date.now();
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) {
        if (v.resetAt <= now) buckets.delete(k);
      }
    }

    const userId = (req as { userId?: string }).userId;
    const key = userId ? `u:${userId}` : `ip:${req.ip || "unknown"}`;
    const entry = buckets.get(key);

    if (!entry || entry.resetAt <= now) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      next();
      return;
    }

    entry.count += 1;
    if (entry.count > max) {
      const retryAfterSec = Math.max(1, Math.ceil((entry.resetAt - now) / 1000));
      res.setHeader("Retry-After", String(retryAfterSec));
      res.status(429).json({
        error: "Too many requests. Please pause briefly and try again.",
        code: label.toUpperCase(),
        retryAfterSec,
      });
      return;
    }

    next();
  };
}
