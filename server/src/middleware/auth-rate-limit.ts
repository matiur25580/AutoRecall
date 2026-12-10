import type { Request, Response, NextFunction } from "express";

type Window = { count: number; resetAt: number };
type Options = { windowMs?: number; maxAttempts?: number; maxKeys?: number; now?: () => number };

export function createAuthRateLimiter(options: Options = {}) {
  const windowMs = options.windowMs ?? 15 * 60 * 1000;
  const maxAttempts = options.maxAttempts ?? 10;
  const maxKeys = options.maxKeys ?? 10_000;
  const now = options.now ?? Date.now;
  const windows = new Map<string, Window>();

  return (req: Request, res: Response, next: NextFunction): void => {
    const current = now();
    for (const [key, value] of windows) {
      if (value.resetAt <= current) windows.delete(key);
    }

    // Express does not trust forwarded headers unless trust proxy is explicitly configured.
    const key = req.ip || req.socket.remoteAddress || "unknown";
    let entry = windows.get(key);
    if (!entry) {
      // Fail closed rather than allowing unbounded memory growth under key churn.
      if (windows.size >= maxKeys) {
        res.setHeader("Retry-After", String(Math.ceil(windowMs / 1000)));
        res.status(429).json({ error: { code: "AUTH_RATE_LIMITED", message: "Too many authentication attempts. Try again later." } });
        return;
      }
      entry = { count: 0, resetAt: current + windowMs };
      windows.set(key, entry);
    }

    if (entry.count >= maxAttempts) {
      res.setHeader("Retry-After", String(Math.max(1, Math.ceil((entry.resetAt - current) / 1000))));
      res.status(429).json({ error: { code: "AUTH_RATE_LIMITED", message: "Too many authentication attempts. Try again later." } });
      return;
    }

    entry.count += 1;
    next();
  };
}

export const authRateLimiter = createAuthRateLimiter();
