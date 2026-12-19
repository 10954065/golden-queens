import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { articles, competitions, fixtures, mediaAssets } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { LIVE_WINDOW_MS, listFixtureSlugs, listResults, listUpcomingFixtures, MAX_FIXTURES } from "./repository";

/**
 * The public fixture lists. Guarantees: only published fixtures appear; every
 * published fixture appears in exactly one of upcoming and results; crests
 * appear only with confirmed usage consent; scheduled reports stay hidden.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const hours = (count: number) => new Date(now.getTime() + count * 60 * 60 * 1000);

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(fixtures);
  await testDb.db.delete(competitions);
  await testDb.db.delete(articles);
  await testDb.db.delete(mediaAssets);
});

type FixtureValues = Partial<typeof fixtures.$inferInsert> & { slug: string };

async function insertFixtures(values: FixtureValues[]) {
  await testDb.db.insert(fixtures).values(
    values.map((value) => ({
      opponentName: `${value.slug} FC`,
      kickoffAt: hours(48),
      publishStatus: "published" as const,
      ...value,
    })),
  );
}

const slugs = (list: { slug: string }[]) => list.map((fixture) => fixture.slug);

describe("listUpcomingFixtures and listResults", () => {
  it("splits every published fixture between upcoming and results, exactly once", async () => {
    await insertFixtures([
      { slug: "future", kickoffAt: hours(48) },
      { slug: "kicked-off-recently", kickoffAt: hours(-1), status: "live", goalsFor: 1, goalsAgainst: 0 },
      { slug: "postponed-past", kickoffAt: hours(-72), status: "postponed", statusNote: "Pitch unavailable" },
      { slug: "postponed-future", kickoffAt: hours(96), status: "postponed" },
      { slug: "cancelled-future", kickoffAt: hours(120), status: "cancelled" },
      { slug: "cancelled-past", kickoffAt: hours(-200), status: "cancelled" },
      { slug: "awaiting-result", kickoffAt: hours(-5) },
      { slug: "completed", kickoffAt: hours(-30), status: "completed", goalsFor: 2, goalsAgainst: 2 },
      { slug: "draft", kickoffAt: hours(24), publishStatus: "draft" },
      { slug: "archived", kickoffAt: hours(-40), publishStatus: "archived", status: "completed", goalsFor: 1, goalsAgainst: 0 },
    ]);

    const upcoming = await listUpcomingFixtures(testDb.db, { now });
    const results = await listResults(testDb.db, { now });

    expect(slugs(upcoming)).toEqual(["postponed-past", "kicked-off-recently", "future", "postponed-future", "cancelled-future"]);
    expect(slugs(results)).toEqual(["awaiting-result", "completed", "cancelled-past"]);
  });

  it("flags matches that kicked off before the live window as past", async () => {
    await insertFixtures([
      { slug: "inside-window", kickoffAt: new Date(now.getTime() - LIVE_WINDOW_MS + 60_000) },
      { slug: "outside-window", kickoffAt: new Date(now.getTime() - LIVE_WINDOW_MS - 60_000) },
    ]);

    const [upcoming] = await listUpcomingFixtures(testDb.db, { now });
    const [result] = await listResults(testDb.db, { now });

    expect(upcoming).toMatchObject({ slug: "inside-window", isPast: false });
    expect(result).toMatchObject({ slug: "outside-window", isPast: true });
  });

  it("returns competition details, consented crests only and due reports only", async () => {
    const [league] = await testDb.db
      .insert(competitions)
      .values({ slug: "regional-league", name: "Regional League", shortName: "RL", kind: "league", season: "2026/27" })
      .returning({ id: competitions.id });
    const [crestOk, crestBlocked] = await testDb.db
      .insert(mediaAssets)
      .values([
        { kind: "image", url: "/uploads/ok.png", altText: "Crest", usageConsentConfirmed: true },
        { kind: "image", url: "/uploads/no.png", altText: "Crest", usageConsentConfirmed: false },
      ])
      .returning({ id: mediaAssets.id });
    const [dueReport, scheduledReport] = await testDb.db
      .insert(articles)
      .values([
        { slug: "due-report", title: "Due", status: "published", publishedAt: hours(-2) },
        { slug: "later-report", title: "Later", status: "published", publishedAt: hours(2) },
      ])
      .returning({ id: articles.id });
    const completed = { status: "completed" as const, goalsFor: 1, goalsAgainst: 0 };
    await insertFixtures([
      { slug: "with-crest", kickoffAt: hours(-30), ...completed, competitionId: league?.id, opponentCrestId: crestOk?.id, reportArticleId: dueReport?.id },
      { slug: "blocked-crest", kickoffAt: hours(-60), ...completed, opponentCrestId: crestBlocked?.id, reportArticleId: scheduledReport?.id },
    ]);

    const [first, second] = await listResults(testDb.db, { now });

    expect(first).toMatchObject({
      slug: "with-crest",
      competition: { slug: "regional-league", name: "Regional League", shortName: "RL", kind: "league", season: "2026/27" },
      opponentCrest: { url: "/uploads/ok.png" },
      reportSlug: "due-report",
    });
    expect(second).toMatchObject({ slug: "blocked-crest", competition: null, opponentCrest: null, reportSlug: null });
  });

  it("keeps demonstration content apart from real matches", async () => {
    const [demoLeague] = await testDb.db
      .insert(competitions)
      .values({ slug: "demo-league", name: "Demo League", isDemo: true })
      .returning({ id: competitions.id });
    const [demoReport, realReport] = await testDb.db
      .insert(articles)
      .values([
        { slug: "demo-report", title: "Demo", status: "published", publishedAt: hours(-2), isDemo: true },
        { slug: "real-report", title: "Real", status: "published", publishedAt: hours(-2) },
      ])
      .returning({ id: articles.id });
    const completed = { status: "completed" as const, goalsFor: 1, goalsAgainst: 0 };
    await insertFixtures([
      { slug: "real-in-demo-league", kickoffAt: hours(-30), ...completed, competitionId: demoLeague?.id },
      { slug: "real-with-demo-report", kickoffAt: hours(-40), ...completed, reportArticleId: demoReport?.id },
      { slug: "demo-with-real-report", kickoffAt: hours(-50), ...completed, isDemo: true, reportArticleId: realReport?.id },
      { slug: "real-with-real-report", kickoffAt: hours(-60), ...completed, reportArticleId: realReport?.id },
    ]);

    const results = await listResults(testDb.db, { now });

    expect(results.map(({ slug, isDemo, reportSlug }) => ({ slug, isDemo, reportSlug }))).toEqual([
      { slug: "real-in-demo-league", isDemo: true, reportSlug: null },
      { slug: "real-with-demo-report", isDemo: false, reportSlug: null },
      { slug: "demo-with-real-report", isDemo: true, reportSlug: null },
      { slug: "real-with-real-report", isDemo: false, reportSlug: "real-report" },
    ]);
  });

  it("caps the limit at the list maximum", async () => {
    await insertFixtures([{ slug: "only-one" }]);
    expect(await listUpcomingFixtures(testDb.db, { now, limit: MAX_FIXTURES * 10 })).toHaveLength(1);
  });
});

describe("listFixtureSlugs", () => {
  it("returns published fixtures only, most recent first", async () => {
    await insertFixtures([
      { slug: "older", kickoffAt: hours(-100), status: "completed", goalsFor: 0, goalsAgainst: 1 },
      { slug: "newer", kickoffAt: hours(100) },
      { slug: "hidden", publishStatus: "draft" },
    ]);

    expect(await listFixtureSlugs(testDb.db)).toEqual(["newer", "older"]);
  });
});
