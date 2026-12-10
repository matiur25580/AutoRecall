import { describe, expect, it } from "vitest";
import { isSessionVersionCurrent, nextSessionVersion } from "./session-version.js";

describe("session version revocation", () => {
  it("accepts a current version", () => {
    expect(isSessionVersionCurrent(4, 4)).toBe(true);
  });

  it("keeps legacy tokens valid only for untouched version-zero accounts", () => {
    expect(isSessionVersionCurrent(undefined, 0)).toBe(true);
    expect(isSessionVersionCurrent(undefined, 1)).toBe(false);
  });

  it("rejects tokens issued before deactivation after reactivation", () => {
    const issuedVersion = 0;
    const afterDeactivation = nextSessionVersion(issuedVersion);
    const afterReactivation = nextSessionVersion(afterDeactivation);
    expect(isSessionVersionCurrent(issuedVersion, afterReactivation)).toBe(false);
    expect(isSessionVersionCurrent(afterDeactivation, afterReactivation)).toBe(false);
    expect(isSessionVersionCurrent(afterReactivation, afterReactivation)).toBe(true);
  });

  it("rejects malformed or negative token and persisted versions", () => {
    expect(isSessionVersionCurrent(-1, 0)).toBe(false);
    expect(isSessionVersionCurrent("0", 0)).toBe(false);
    expect(isSessionVersionCurrent(0, -1)).toBe(false);
    expect(isSessionVersionCurrent(0, "0")).toBe(false);
  });

  it("increments monotonically and fails closed on invalid values or exhaustion", () => {
    expect(nextSessionVersion(0)).toBe(1);
    expect(nextSessionVersion(8)).toBe(9);
    expect(() => nextSessionVersion(-1)).toThrow();
    expect(() => nextSessionVersion("0")).toThrow();
    expect(() => nextSessionVersion(Number.MAX_SAFE_INTEGER)).toThrow();
  });
});
