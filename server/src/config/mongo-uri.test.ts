import { describe, expect, it } from "vitest";
import { hasMongoCredentials } from "./mongo-uri.js";

describe("MongoDB connection URI authentication", () => {
  it("accepts authenticated replica-set and SRV connection strings", () => {
    expect(
      hasMongoCredentials(
        "mongodb://autorecall_app:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef@127.0.0.1:27017/autorecall?authSource=autorecall&replicaSet=rs0",
      ),
    ).toBe(true);
    expect(
      hasMongoCredentials(
        "mongodb+srv://autorecall_app:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef@cluster.example.test/autorecall?authSource=autorecall",
      ),
    ).toBe(true);
  });

  it("rejects missing credentials, missing database names and non-MongoDB URLs", () => {
    expect(hasMongoCredentials("mongodb://127.0.0.1:27017/autorecall")).toBe(false);
    expect(hasMongoCredentials("mongodb://user@127.0.0.1:27017/autorecall")).toBe(false);
    expect(hasMongoCredentials("mongodb://user:password@127.0.0.1:27017")).toBe(false);
    expect(hasMongoCredentials("https://example.test/autorecall")).toBe(false);
    expect(hasMongoCredentials("not-a-uri")).toBe(false);
  });
});
