import { describe, expect, it } from "vitest";
import {
  createToken,
  deriveKey,
  hashIdentifier,
  hashIp,
  hashToken,
  safeEqual,
  sign,
  verifySignature,
} from "./crypto";

const SECRET = "test-secret-".padEnd(48, "x");

describe("deriveKey", () => {
  it("derives a stable 32-byte key per purpose", () => {
    expect(deriveKey(SECRET, "unsubscribe")).toHaveLength(32);
    expect(deriveKey(SECRET, "unsubscribe").equals(deriveKey(SECRET, "unsubscribe"))).toBe(true);
  });

  it("separates keys by purpose and by secret", () => {
    expect(deriveKey(SECRET, "unsubscribe").equals(deriveKey(SECRET, "session"))).toBe(false);
    expect(deriveKey(SECRET, "session").equals(deriveKey(`${SECRET}-other`, "session"))).toBe(false);
  });
});

describe("tokens", () => {
  it("creates unique, URL-safe tokens", () => {
    const tokens = new Set(Array.from({ length: 50 }, () => createToken()));

    expect(tokens.size).toBe(50);
    for (const token of tokens) expect(token).toMatch(/^[A-Za-z0-9_-]{43}$/);
  });

  it("hashes tokens one-way and deterministically", () => {
    const token = createToken();

    expect(hashToken(token)).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken(token)).toBe(hashToken(token));
    expect(hashToken(token)).not.toContain(token);
  });
});

describe("signatures", () => {
  const key = deriveKey(SECRET, "unsubscribe");

  it("verifies a genuine signature", () => {
    expect(verifySignature(key, "subscriber-1", sign(key, "subscriber-1"))).toBe(true);
  });

  it("rejects a signature for another value or from another key", () => {
    expect(verifySignature(key, "subscriber-2", sign(key, "subscriber-1"))).toBe(false);
    expect(verifySignature(deriveKey(SECRET, "session"), "subscriber-1", sign(key, "subscriber-1"))).toBe(false);
    expect(verifySignature(key, "subscriber-1", "short")).toBe(false);
  });

  it("compares strings safely regardless of length", () => {
    expect(safeEqual("abc", "abc")).toBe(true);
    expect(safeEqual("abc", "abd")).toBe(false);
    expect(safeEqual("abc", "abcd")).toBe(false);
  });
});

describe("hashIp", () => {
  const monday = new Date("2026-12-14T10:00:00Z");

  it("is stable within a UTC day and never contains the address", () => {
    const later = new Date("2026-12-14T23:59:00Z");

    expect(hashIp(SECRET, "203.0.113.7", monday)).toBe(hashIp(SECRET, "203.0.113.7", later));
    expect(hashIp(SECRET, "203.0.113.7", monday)).not.toContain("203.0.113.7");
  });

  it("rotates daily and differs per address", () => {
    const tuesday = new Date("2026-12-15T00:00:01Z");

    expect(hashIp(SECRET, "203.0.113.7", monday)).not.toBe(hashIp(SECRET, "203.0.113.7", tuesday));
    expect(hashIp(SECRET, "203.0.113.7", monday)).not.toBe(hashIp(SECRET, "203.0.113.8", monday));
  });
});

describe("hashIdentifier", () => {
  it("normalises case and whitespace so one address maps to one key", () => {
    expect(hashIdentifier(SECRET, " Fan@Example.com ")).toBe(hashIdentifier(SECRET, "fan@example.com"));
  });

  it("depends on the secret and never contains the identifier", () => {
    const hashed = hashIdentifier(SECRET, "fan@example.com");

    expect(hashed).not.toContain("fan");
    expect(hashed).toHaveLength(32);
    expect(hashed).not.toBe(hashIdentifier(`${SECRET}-other`, "fan@example.com"));
  });
});
