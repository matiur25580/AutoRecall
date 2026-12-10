import { describe, expect, it, vi } from "vitest";
import { createAuthRateLimiter } from "./auth-rate-limit.js";

function invoke(middleware: ReturnType<typeof createAuthRateLimiter>, ip = "203.0.113.10") {
  const req = { ip, socket: { remoteAddress: ip } } as never;
  const headers: Record<string, string> = {};
  const result = { statusCode: 200, body: undefined as unknown, continued: false };
  const res = {
    setHeader: (name: string, value: string) => { headers[name] = value; },
    status: (statusCode: number) => { result.statusCode = statusCode; return res; },
    json: (body: unknown) => { result.body = body; return res; },
  } as never;
  middleware(req, res, (() => { result.continued = true; }) as never);
  return { ...result, headers };
}

describe("authentication rate limiter", () => {
  it("allows requests up to the configured limit and then returns 429", () => {
    const limiter = createAuthRateLimiter({ windowMs: 60_000, maxAttempts: 2 });
    expect(invoke(limiter).continued).toBe(true);
    expect(invoke(limiter).continued).toBe(true);
    const blocked = invoke(limiter);
    expect(blocked.statusCode).toBe(429);
    expect(blocked.body).toMatchObject({ error: { code: "AUTH_RATE_LIMITED" } });
    expect(blocked.headers["Retry-After"]).toBe("60");
  });

  it("tracks clients independently", () => {
    const limiter = createAuthRateLimiter({ maxAttempts: 1 });
    expect(invoke(limiter, "198.51.100.1").continued).toBe(true);
    expect(invoke(limiter, "198.51.100.2").continued).toBe(true);
    expect(invoke(limiter, "198.51.100.1").statusCode).toBe(429);
  });

  it("resets expired windows", () => {
    let current = 1_000;
    const limiter = createAuthRateLimiter({ windowMs: 1_000, maxAttempts: 1, now: () => current });
    expect(invoke(limiter).continued).toBe(true);
    expect(invoke(limiter).statusCode).toBe(429);
    current += 1_001;
    expect(invoke(limiter).continued).toBe(true);
  });

  it("bounds memory and fails closed when key capacity is exhausted", () => {
    const limiter = createAuthRateLimiter({ maxAttempts: 10, maxKeys: 1 });
    expect(invoke(limiter, "192.0.2.1").continued).toBe(true);
    expect(invoke(limiter, "192.0.2.2").statusCode).toBe(429);
  });
});
