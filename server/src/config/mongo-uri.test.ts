import { describe, expect, it } from "vitest";
import {
  hasMongoCredentials,
  hasSecureMongoTransport,
  isMongoTransportAllowed,
} from "./mongo-uri.js";

const credentials = "autorecall_app:0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";

describe("MongoDB connection URI authentication", () => {
  it("accepts authenticated replica-set and SRV connection strings", () => {
    expect(
      hasMongoCredentials(
        `mongodb://${credentials}@127.0.0.1:27017/autorecall?authSource=autorecall&replicaSet=rs0`,
      ),
    ).toBe(true);
    expect(
      hasMongoCredentials(
        `mongodb+srv://${credentials}@cluster.example.test/autorecall?authSource=autorecall`,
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

describe("production MongoDB TLS policy", () => {
  it("requires TLS in production while leaving local development/test policy unchanged", () => {
    const plainUri = `mongodb://${credentials}@db.example.test/autorecall`;
    const tlsUri = `mongodb://${credentials}@db.example.test/autorecall?tls=true`;
    expect(isMongoTransportAllowed(plainUri, "development")).toBe(true);
    expect(isMongoTransportAllowed(plainUri, "test")).toBe(true);
    expect(isMongoTransportAllowed(plainUri, "production")).toBe(false);
    expect(isMongoTransportAllowed(tlsUri, "production")).toBe(true);
  });

  it("requires TLS for standard URIs and accepts the SRV TLS default", () => {
    expect(hasSecureMongoTransport(`mongodb://${credentials}@db.example.test/autorecall?tls=true`)).toBe(true);
    expect(hasSecureMongoTransport(`mongodb+srv://${credentials}@cluster.example.test/autorecall`)).toBe(true);
    expect(hasSecureMongoTransport(`mongodb://${credentials}@db.example.test/autorecall`)).toBe(false);
    expect(hasSecureMongoTransport(`mongodb://${credentials}@db.example.test/autorecall?ssl=true`)).toBe(true);
    expect(hasSecureMongoTransport(`mongodb+srv://${credentials}@cluster.example.test/autorecall?tls=false`)).toBe(false);
  });

  it("rejects disabled or conflicting TLS and certificate-verification options", () => {
    for (const option of [
      "tlsInsecure=true",
      "tlsAllowInvalidCertificates=true",
      "tlsAllowInvalidHostnames=true",
      "ssl=false",
      "tls=true&ssl=false",
      "tls=maybe",
      "tls=true&tls=false",
    ]) {
      expect(
        hasSecureMongoTransport(`mongodb://${credentials}@db.example.test/autorecall?${option}`),
      ).toBe(false);
    }
  });

  it("allows explicit certificate verification settings and CA configuration", () => {
    expect(
      hasSecureMongoTransport(
        `mongodb://${credentials}@db.example.test/autorecall?tls=true&tlsAllowInvalidCertificates=false&tlsAllowInvalidHostnames=false&tlsCAFile=%2Fetc%2Fssl%2Fmongo-ca.pem`,
      ),
    ).toBe(true);
  });
});
