import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { eq } from "drizzle-orm";
import { newsletterSubscribers } from "@/db/schema";
import { hashToken } from "@/lib/security/crypto";
import { createTestDb, type TestDatabase } from "@/test/db";
import { CONFIRM_TOKEN_TTL_MS, confirmSubscription, isUuid, requestSubscription, unsubscribe } from "./service";

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(newsletterSubscribers);
});

async function findByEmail(email: string) {
  const [row] = await testDb.db.select().from(newsletterSubscribers).where(eq(newsletterSubscribers.email, email));
  return row;
}

describe("requestSubscription", () => {
  it("creates a pending subscriber holding only the token hash", async () => {
    const outcome = await requestSubscription(testDb.db, { email: "fan@example.com", firstName: "Ama", ipHash: "h1" }, now);

    expect(outcome.kind).toBe("confirmation_required");
    const row = await findByEmail("fan@example.com");
    expect(row?.status).toBe("pending");
    expect(row?.firstName).toBe("Ama");
    expect(row?.consentedAt).toEqual(now);
    expect(row?.confirmTokenExpiresAt).toEqual(new Date(now.getTime() + CONFIRM_TOKEN_TTL_MS));
    if (outcome.kind === "confirmation_required") {
      expect(row?.confirmTokenHash).toBe(hashToken(outcome.token));
      expect(row?.confirmTokenHash).not.toBe(outcome.token);
    }
  });

  it("refreshes the token for a repeated pending sign-up without duplicating the address", async () => {
    const first = await requestSubscription(testDb.db, { email: "fan@example.com", firstName: "Ama" }, now);
    const second = await requestSubscription(testDb.db, { email: "fan@example.com" }, now);

    const rows = await testDb.db.select().from(newsletterSubscribers);
    expect(rows).toHaveLength(1);
    expect(rows[0]?.firstName).toBe("Ama");
    if (first.kind === "confirmation_required" && second.kind === "confirmation_required") {
      expect(second.token).not.toBe(first.token);
      expect(rows[0]?.confirmTokenHash).toBe(hashToken(second.token));
    }
  });

  it("leaves a confirmed subscriber untouched", async () => {
    const first = await requestSubscription(testDb.db, { email: "fan@example.com" }, now);
    if (first.kind !== "confirmation_required") throw new Error("expected a token");
    await confirmSubscription(testDb.db, first.token, now);

    const again = await requestSubscription(testDb.db, { email: "fan@example.com", firstName: "New" }, now);

    expect(again).toEqual({ kind: "already_confirmed" });
    const row = await findByEmail("fan@example.com");
    expect(row?.status).toBe("confirmed");
    expect(row?.firstName).toBeNull();
    expect(row?.confirmTokenHash).toBeNull();
  });

  it("lets an unsubscribed address opt in again", async () => {
    const first = await requestSubscription(testDb.db, { email: "fan@example.com" }, now);
    if (first.kind !== "confirmation_required") throw new Error("expected a token");
    await unsubscribe(testDb.db, first.subscriberId, now);

    const again = await requestSubscription(testDb.db, { email: "fan@example.com" }, now);

    expect(again.kind).toBe("confirmation_required");
    expect((await findByEmail("fan@example.com"))?.status).toBe("pending");
  });
});

describe("confirmSubscription", () => {
  it("confirms a valid token once and clears it", async () => {
    const outcome = await requestSubscription(testDb.db, { email: "fan@example.com", firstName: "Ama" }, now);
    if (outcome.kind !== "confirmation_required") throw new Error("expected a token");

    const confirmed = await confirmSubscription(testDb.db, outcome.token, now);
    const reused = await confirmSubscription(testDb.db, outcome.token, now);

    expect(confirmed).toEqual({
      kind: "confirmed",
      subscriberId: outcome.subscriberId,
      email: "fan@example.com",
      firstName: "Ama",
    });
    expect(reused).toEqual({ kind: "invalid" });
    const row = await findByEmail("fan@example.com");
    expect(row?.status).toBe("confirmed");
    expect(row?.confirmedAt).toEqual(now);
    expect(row?.confirmTokenHash).toBeNull();
  });

  it("reports an expired token distinctly", async () => {
    const outcome = await requestSubscription(testDb.db, { email: "fan@example.com" }, now);
    if (outcome.kind !== "confirmation_required") throw new Error("expected a token");
    const later = new Date(now.getTime() + CONFIRM_TOKEN_TTL_MS + 1);

    expect(await confirmSubscription(testDb.db, outcome.token, later)).toEqual({ kind: "expired" });
    expect((await findByEmail("fan@example.com"))?.status).toBe("pending");
  });

  it("rejects unknown, empty and oversized tokens", async () => {
    expect(await confirmSubscription(testDb.db, "unknown-token", now)).toEqual({ kind: "invalid" });
    expect(await confirmSubscription(testDb.db, "", now)).toEqual({ kind: "invalid" });
    expect(await confirmSubscription(testDb.db, "x".repeat(500), now)).toEqual({ kind: "invalid" });
  });
});

describe("unsubscribe", () => {
  it("unsubscribes idempotently and keeps the first unsubscribe time", async () => {
    const outcome = await requestSubscription(testDb.db, { email: "fan@example.com" }, now);
    if (outcome.kind !== "confirmation_required") throw new Error("expected a token");
    const later = new Date(now.getTime() + 60_000);

    expect(await unsubscribe(testDb.db, outcome.subscriberId, now)).toEqual({ kind: "unsubscribed" });
    expect(await unsubscribe(testDb.db, outcome.subscriberId, later)).toEqual({ kind: "unsubscribed" });

    const row = await findByEmail("fan@example.com");
    expect(row?.status).toBe("unsubscribed");
    expect(row?.unsubscribedAt).toEqual(now);
    expect(row?.confirmTokenHash).toBeNull();
  });

  it("returns not_found for unknown or malformed ids without querying invalid uuids", async () => {
    expect(await unsubscribe(testDb.db, "00000000-0000-4000-8000-000000000000", now)).toEqual({ kind: "not_found" });
    expect(await unsubscribe(testDb.db, "not-a-uuid", now)).toEqual({ kind: "not_found" });
  });

  it("recognises uuids", () => {
    expect(isUuid("00000000-0000-4000-8000-000000000000")).toBe(true);
    expect(isUuid("1; DROP TABLE x")).toBe(false);
  });
});
