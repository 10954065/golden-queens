import { createHash, createHmac, hkdfSync, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Key separation: every purpose gets its own subkey derived from AUTH_SECRET
 * with HKDF, so a leak or misuse in one place cannot be replayed in another.
 */
export type KeyPurpose = "ip-hash" | "unsubscribe" | "session" | "identifier";

const KEY_BYTES = 32;
const HKDF_SALT = "golden-queens-sc:v1";

export function deriveKey(secret: string, purpose: KeyPurpose): Buffer {
  return Buffer.from(hkdfSync("sha256", secret, HKDF_SALT, purpose, KEY_BYTES));
}

/** URL-safe random token (256 bits by default). */
export function createToken(bytes = 32): string {
  return randomBytes(bytes).toString("base64url");
}

/** One-way hash for storing tokens: the database never holds the usable value. */
export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function sign(key: Buffer, value: string): string {
  return createHmac("sha256", key).update(value).digest("base64url");
}

/** Constant-time comparison of two strings (false when lengths differ). */
export function safeEqual(a: string, b: string): boolean {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

export function verifySignature(key: Buffer, value: string, signature: string): boolean {
  return safeEqual(sign(key, value), signature);
}

const DAY_MS = 86_400_000;

/**
 * Pseudonymous client identifier for abuse throttling. The keyed hash rotates
 * every UTC day, so stored values cannot be correlated across days or
 * reversed by brute-forcing the IPv4 space without the secret.
 */
export function hashIp(secret: string, ip: string, now: Date = new Date()): string {
  const day = Math.floor(now.getTime() / DAY_MS);
  return sign(deriveKey(secret, "ip-hash"), `${day}:${ip}`).slice(0, 32);
}

/**
 * Stable keyed hash of a personal identifier (e.g. an email address) for use
 * in throttling keys: unlike a plain SHA-256 it cannot be reversed with a
 * dictionary of known addresses without the secret.
 */
export function hashIdentifier(secret: string, value: string): string {
  return sign(deriveKey(secret, "identifier"), value.trim().toLowerCase()).slice(0, 32);
}
