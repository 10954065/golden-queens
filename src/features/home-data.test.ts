import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { articles, competitions, fixtures, mediaAssets, newsCategories, players } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { findLatestResult, findNextFixture } from "./fixtures/repository";
import { listLatestArticles } from "./news/repository";
import { listSpotlightPlayers, playerDisplayName } from "./players/repository";

/**
 * Public read models behind the homepage. The key guarantees: drafts,
 * future-dated and unconsented content never appear, and images are only
 * returned when the club has confirmed permission to publish them.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const past = new Date("2026-12-01T12:00:00Z");
const consent = { publicationConsent: true, consentGivenBy: "guardian", consentRecordedAt: past } as const;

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
  await testDb.db.delete(newsCategories);
  await testDb.db.delete(players);
  await testDb.db.delete(mediaAssets);
});

async function insertImage(consented: boolean): Promise<string> {
  const [row] = await testDb.db
    .insert(mediaAssets)
    .values({
      kind: "image",
      url: `/uploads/${consented ? "ok" : "no"}.jpg`,
      altText: "Player portrait",
      width: 800,
      height: 1000,
      usageConsentConfirmed: consented,
    })
    .returning({ id: mediaAssets.id });
  if (!row) throw new Error("image insert failed");
  return row.id;
}

describe("listSpotlightPlayers", () => {
  it("returns only published players, first team first, with consented photos only", async () => {
    const okPhoto = await insertImage(true);
    const blockedPhoto = await insertImage(false);
    await testDb.db.insert(players).values([
      {
        slug: "academy-a",
        firstName: "Ama",
        lastName: "Mensah",
        position: "forward",
        squad: "academy",
        status: "published",
        publishedAt: past,
        photoId: okPhoto,
        ...consent,
      },
      {
        slug: "first-b",
        firstName: "Efua",
        lastName: "Owusu",
        knownAs: "Efua O.",
        position: "goalkeeper",
        squad: "first_team",
        status: "published",
        publishedAt: past,
        photoId: blockedPhoto,
        shirtNumber: 1,
        ...consent,
      },
      { slug: "draft-c", firstName: "Draft", lastName: "Player", position: "defender", status: "draft" },
      {
        slug: "future-d",
        firstName: "Future",
        lastName: "Player",
        position: "defender",
        status: "published",
        publishedAt: new Date("2027-01-01T00:00:00Z"),
        ...consent,
      },
    ]);

    const cards = await listSpotlightPlayers(testDb.db, 10, now);

    expect(cards.map((card) => card.slug)).toEqual(["first-b", "academy-a"]);
    expect(cards[0]).toMatchObject({ displayName: "Efua O.", shirtNumber: 1, photo: null });
    expect(cards[1]?.photo).toMatchObject({ url: "/uploads/ok.jpg", alt: "Player portrait", width: 800 });
    expect(Object.keys(cards[0] ?? {})).not.toContain("bio");
  });

  it("respects the limit", async () => {
    await testDb.db.insert(players).values(
      Array.from({ length: 5 }, (_, i) => ({
        slug: `p-${i}`,
        firstName: "P",
        lastName: `${i}`,
        position: "midfielder" as const,
        status: "published" as const,
        publishedAt: past,
        ...consent,
      })),
    );

    expect(await listSpotlightPlayers(testDb.db, 3, now)).toHaveLength(3);
  });

  it("prefers a known-as name and ignores a blank one", () => {
    expect(playerDisplayName({ firstName: "Akosua", lastName: "Boateng", knownAs: null })).toBe("Akosua Boateng");
    expect(playerDisplayName({ firstName: "Akosua", lastName: "Boateng", knownAs: "  " })).toBe("Akosua Boateng");
  });
});

describe("match centre", () => {
  it("finds the next published scheduled fixture and the latest result", async () => {
    const [league] = await testDb.db
      .insert(competitions)
      .values({ slug: "league", name: "Regional League", shortName: "RL" })
      .returning({ id: competitions.id });
    const [report] = await testDb.db
      .insert(articles)
      .values({ slug: "report", title: "Report", status: "published", publishedAt: past })
      .returning({ id: articles.id });

    await testDb.db.insert(fixtures).values([
      { slug: "later-fc", opponentName: "Later FC", kickoffAt: new Date("2027-01-20T15:00:00Z"), publishStatus: "published" },
      {
        slug: "next-fc", opponentName: "Next FC",
        kickoffAt: new Date("2027-01-10T15:00:00Z"),
        publishStatus: "published",
        competitionId: league?.id,
      },
      { slug: "hidden-fc", opponentName: "Hidden FC", kickoffAt: new Date("2027-01-05T15:00:00Z"), publishStatus: "draft" },
      {
        slug: "postponed-fc", opponentName: "Postponed FC",
        kickoffAt: new Date("2027-01-06T15:00:00Z"),
        publishStatus: "published",
        status: "postponed",
      },
      {
        slug: "old-fc", opponentName: "Old FC",
        kickoffAt: new Date("2026-11-01T15:00:00Z"),
        publishStatus: "published",
        status: "completed",
        goalsFor: 2,
        goalsAgainst: 1,
        reportArticleId: report?.id,
      },
      {
        slug: "older-fc", opponentName: "Older FC",
        kickoffAt: new Date("2026-10-01T15:00:00Z"),
        publishStatus: "published",
        status: "completed",
        goalsFor: 0,
        goalsAgainst: 0,
      },
    ]);

    const next = await findNextFixture(testDb.db, now);
    const latest = await findLatestResult(testDb.db, now);

    expect(next).toMatchObject({ slug: "next-fc", opponentName: "Next FC", competition: { name: "Regional League", shortName: "RL" } });
    expect(latest).toMatchObject({ slug: "old-fc", opponentName: "Old FC", goalsFor: 2, goalsAgainst: 1, reportSlug: "report" });
  });

  it("keeps a match that kicked off recently as the next fixture while it may be live", async () => {
    await testDb.db.insert(fixtures).values({
      slug: "live-fc", opponentName: "Live FC",
      kickoffAt: new Date(now.getTime() - 60 * 60 * 1000),
      publishStatus: "published",
      status: "live",
      goalsFor: 0,
      goalsAgainst: 0,
    });

    expect((await findNextFixture(testDb.db, now))?.opponentName).toBe("Live FC");
  });

  it("does not link a match report that is published but scheduled for later", async () => {
    const [scheduled] = await testDb.db
      .insert(articles)
      .values({
        slug: "scheduled-report",
        title: "Scheduled report",
        status: "published",
        publishedAt: new Date("2027-01-01T00:00:00Z"),
      })
      .returning({ id: articles.id });
    await testDb.db.insert(fixtures).values({
      slug: "report-fc", opponentName: "Report FC",
      kickoffAt: past,
      publishStatus: "published",
      status: "completed",
      goalsFor: 1,
      goalsAgainst: 1,
      reportArticleId: scheduled?.id,
    });

    expect(await findLatestResult(testDb.db, now)).toMatchObject({ slug: "report-fc", opponentName: "Report FC", reportSlug: null });
  });

  it("returns null when nothing is published", async () => {
    expect(await findNextFixture(testDb.db, now)).toBeNull();
    expect(await findLatestResult(testDb.db, now)).toBeNull();
  });
});

describe("listLatestArticles", () => {
  it("lists published articles newest first, hiding drafts and scheduled posts", async () => {
    const [category] = await testDb.db
      .insert(newsCategories)
      .values({ slug: "club-news", name: "Club News" })
      .returning({ id: newsCategories.id });
    const cover = await insertImage(true);

    await testDb.db.insert(articles).values([
      { slug: "older", title: "Older", status: "published", publishedAt: new Date("2026-11-01T09:00:00Z") },
      {
        slug: "newest",
        title: "Newest",
        status: "published",
        publishedAt: past,
        categoryId: category?.id,
        coverId: cover,
        isDemo: true,
      },
      { slug: "draft", title: "Draft", status: "draft" },
      { slug: "scheduled", title: "Scheduled", status: "published", publishedAt: new Date("2027-02-01T09:00:00Z") },
    ]);

    const cards = await listLatestArticles(testDb.db, 10, now);

    expect(cards.map((card) => card.slug)).toEqual(["newest", "older"]);
    expect(cards[0]).toMatchObject({
      category: { slug: "club-news", name: "Club News" },
      cover: { url: "/uploads/ok.jpg" },
      isDemo: true,
    });
    expect(cards[1]?.category).toBeNull();
  });
});
