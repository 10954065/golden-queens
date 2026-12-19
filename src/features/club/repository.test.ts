import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { clubMilestones } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { listPublishedMilestones } from "./repository";

/**
 * The club timeline must only ever show milestones the club has confirmed
 * and published, in a stable chronological order.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const past = new Date("2026-12-01T12:00:00Z");
const future = new Date("2027-01-10T12:00:00Z");

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(clubMilestones);
});

describe("listPublishedMilestones", () => {
  it("returns only published milestones whose publication time has passed", async () => {
    await testDb.db.insert(clubMilestones).values([
      { year: 2026, title: "Published", status: "published", publishedAt: past },
      { year: 2026, title: "Draft", status: "draft" },
      { year: 2026, title: "Archived", status: "archived", publishedAt: past },
      { year: 2026, title: "Scheduled", status: "published", publishedAt: future },
    ]);

    const milestones = await listPublishedMilestones(testDb.db, now);

    expect(milestones.map((m) => m.title)).toEqual(["Published"]);
  });

  it("orders by year, then year-only before dated entries, then the editor's order", async () => {
    const published = { status: "published" as const, publishedAt: past };
    await testDb.db.insert(clubMilestones).values([
      { year: 2027, month: 2, title: "2027 Feb", ...published },
      { year: 2026, month: 9, title: "2026 Sep", ...published },
      { year: 2026, month: 3, sortOrder: 2, title: "2026 Mar (second)", ...published },
      { year: 2026, month: 3, sortOrder: 1, title: "2026 Mar (first)", ...published },
      { year: 2026, title: "2026 (year only)", ...published },
    ]);

    const milestones = await listPublishedMilestones(testDb.db, now);

    expect(milestones.map((m) => m.title)).toEqual([
      "2026 (year only)",
      "2026 Mar (first)",
      "2026 Mar (second)",
      "2026 Sep",
      "2027 Feb",
    ]);
  });

  it("returns the public fields only, including the demonstration flag", async () => {
    await testDb.db.insert(clubMilestones).values({
      year: 2026,
      month: 6,
      title: "Sample milestone",
      summary: "For layout review only.",
      status: "published",
      publishedAt: past,
      isDemo: true,
    });

    const [milestone] = await listPublishedMilestones(testDb.db, now);

    expect(milestone).toEqual({
      id: expect.any(String),
      year: 2026,
      month: 6,
      title: "Sample milestone",
      summary: "For layout review only.",
      isDemo: true,
    });
  });
});
