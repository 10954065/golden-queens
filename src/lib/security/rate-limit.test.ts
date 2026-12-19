import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { rateLimits } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { consumeRateLimit, purgeExpiredRateLimits, type RateLimitRule } from "./rate-limit";

const RULE: RateLimitRule = { action: "newsletter", limit: 3, windowMs: 60_000 };
const START = new Date("2026-12-19T10:00:00Z");
const at = (offsetMs: number) => new Date(START.getTime() + offsetMs);

let testDb: TestDatabase;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

describe("consumeRateLimit", () => {
  it("allows requests up to the limit, then blocks within the window", async () => {
    const results = [];
    for (let i = 0; i < 4; i += 1) results.push(await consumeRateLimit(testDb.db, RULE, "client-a", at(i * 1_000)));

    expect(results.map((result) => result.allowed)).toEqual([true, true, true, false]);
    expect(results.map((result) => result.remaining)).toEqual([2, 1, 0, 0]);
    expect(results[3]?.resetAt.toISOString()).toBe(at(60_000).toISOString());
  });

  it("starts a fresh window once the previous one has expired", async () => {
    const result = await consumeRateLimit(testDb.db, RULE, "client-a", at(61_000));

    expect(result.allowed).toBe(true);
    expect(result.remaining).toBe(2);
    expect(result.resetAt.toISOString()).toBe(at(121_000).toISOString());
  });

  it("counts each client and each action separately", async () => {
    const otherClient = await consumeRateLimit(testDb.db, RULE, "client-b", at(2_000));
    const otherAction = await consumeRateLimit(testDb.db, { ...RULE, action: "contact" }, "client-a", at(2_000));

    expect(otherClient.remaining).toBe(2);
    expect(otherAction.remaining).toBe(2);
  });
});

describe("purgeExpiredRateLimits", () => {
  it("removes only counters whose window has ended", async () => {
    const purged = await purgeExpiredRateLimits(testDb.db, at(90_000));
    const stillCounting = await consumeRateLimit(testDb.db, RULE, "client-a", at(91_000));

    // client-b and contact windows ended at 62s; client-a's runs to 121s.
    expect(purged).toBe(2);
    expect(stillCounting.remaining).toBe(1);
  });
});

describe("automatic sweep", () => {
  it("deletes expired counters whenever a new window starts, keeping live ones", async () => {
    const later = (offsetMs: number) => at(1_000_000 + offsetMs);
    await consumeRateLimit(testDb.db, RULE, "sweep-old", later(0)); // window ends at +60s
    await consumeRateLimit(testDb.db, RULE, "sweep-live", later(30_000)); // window ends at +90s
    await consumeRateLimit(testDb.db, RULE, "sweep-new", later(70_000)); // new window → sweep

    const rows = await testDb.db.select({ key: rateLimits.key }).from(rateLimits);

    expect(rows.map(({ key }) => key).sort()).toEqual(["newsletter:sweep-live", "newsletter:sweep-new"]);
  });
});
