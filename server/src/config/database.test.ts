import { describe, expect, it } from "vitest";
import { supportsMongoTransactions } from "./database.js";

describe("MongoDB transaction capability", () => {
  it("accepts replica set and mongos hello responses", () => {
    expect(supportsMongoTransactions({ setName: "rs0" })).toBe(true);
    expect(supportsMongoTransactions({ setName: "production-rs" })).toBe(true);
    expect(supportsMongoTransactions({ msg: "isdbgrid" })).toBe(true);
  });

  it("rejects standalone MongoDB responses", () => {
    expect(supportsMongoTransactions({})).toBe(false);
    expect(supportsMongoTransactions({ setName: null })).toBe(false);
    expect(supportsMongoTransactions({ setName: 1 })).toBe(false);
  });
});
