import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { articles, fixtureEvents, fixtureSquadMembers, fixtures, players } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { findFixtureDetail, subjectIsClubPlayer } from "./match-detail";

/**
 * The match page read model. The key guarantee: a Golden Queens player is
 * named only through a published, consented, due profile, and a real match
 * never names a demonstration player. Opponent names are shown as entered.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const past = new Date("2026-12-01T12:00:00Z");
const publicProfile = {
  status: "published",
  publishedAt: past,
  publicationConsent: true,
  consentGivenBy: "guardian",
  consentRecordedAt: past,
} as const;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(fixtureEvents);
  await testDb.db.delete(fixtureSquadMembers);
  await testDb.db.delete(fixtures);
  await testDb.db.delete(players);
  await testDb.db.delete(articles);
});

async function insertPlayer(values: Partial<typeof players.$inferInsert> & { slug: string }): Promise<string> {
  const [row] = await testDb.db
    .insert(players)
    .values({ firstName: "Ama", lastName: values.slug, position: "forward", ...values })
    .returning({ id: players.id });
  if (!row) throw new Error("player insert failed");
  return row.id;
}

async function insertFixture(values: Partial<typeof fixtures.$inferInsert> = {}): Promise<string> {
  const [row] = await testDb.db
    .insert(fixtures)
    .values({
      slug: "2026-12-12-opponents-fc",
      opponentName: "Opponents FC",
      kickoffAt: new Date("2026-12-12T15:00:00Z"),
      status: "completed",
      goalsFor: 2,
      goalsAgainst: 1,
      publishStatus: "published",
      ...values,
    })
    .returning({ id: fixtures.id });
  if (!row) throw new Error("fixture insert failed");
  return row.id;
}

describe("subjectIsClubPlayer", () => {
  it("treats an own goal as conceded by the side it is not credited to", () => {
    expect(subjectIsClubPlayer("goal", true)).toBe(true);
    expect(subjectIsClubPlayer("yellow_card", false)).toBe(false);
    expect(subjectIsClubPlayer("own_goal", true)).toBe(false);
    expect(subjectIsClubPlayer("own_goal", false)).toBe(true);
  });
});

describe("findFixtureDetail", () => {
  it("returns null for unknown and unpublished matches", async () => {
    await insertFixture({ publishStatus: "draft" });
    expect(await findFixtureDetail(testDb.db, "2026-12-12-opponents-fc", now)).toBeNull();
    expect(await findFixtureDetail(testDb.db, "no-such-match", now)).toBeNull();
  });

  it("returns the match facts, ticket information and a due match report", async () => {
    const [report] = await testDb.db
      .insert(articles)
      .values({ slug: "match-report", title: "Report title", excerpt: "Summary.", bylineName: "Club media", status: "published", publishedAt: past })
      .returning({ id: articles.id });
    await insertFixture({ ticketInfo: "Free entry", reportArticleId: report?.id });

    const detail = await findFixtureDetail(testDb.db, "2026-12-12-opponents-fc", now);

    expect(detail).toMatchObject({
      slug: "2026-12-12-opponents-fc",
      ticketInfo: "Free entry",
      reportSlug: "match-report",
      report: { slug: "match-report", title: "Report title", excerpt: "Summary.", bylineName: "Club media", publishedAt: past },
      events: [],
      squad: { starters: [], substitutes: [], hasUnlisted: false },
    });
  });

  it("names club players only through public profiles and shows opponent names as entered", async () => {
    const scorer = await insertPlayer({ slug: "public-scorer", firstName: "Abena", lastName: "Asante", ...publicProfile });
    const assist = await insertPlayer({ slug: "public-assist", knownAs: "Kosi", ...publicProfile });
    const hidden = await insertPlayer({ slug: "draft-player" });
    const fixtureId = await insertFixture();
    await testDb.db.insert(fixtureEvents).values([
      { fixtureId, kind: "note", note: "Played in heavy rain", forGoldenQueens: true },
      { fixtureId, kind: "goal", minute: 12, playerId: scorer, relatedPlayerId: assist, note: "Header from a corner" },
      { fixtureId, kind: "goal", minute: 30, forGoldenQueens: false, subjectName: "  Opponent Striker  " },
      { fixtureId, kind: "yellow_card", minute: 45, addedTime: 2, playerId: hidden, note: "Booked for dissent" },
      { fixtureId, kind: "goal", minute: 45, playerId: scorer, relatedPlayerId: hidden },
      { fixtureId, kind: "goal", minute: 60, subjectName: "Unlinked Club Name" },
      { fixtureId, kind: "own_goal", minute: 70, forGoldenQueens: true, subjectName: "Opponent Defender" },
      { fixtureId, kind: "own_goal", minute: 80, forGoldenQueens: false, subjectName: "Club Defender" },
      // A stray link on an opponent's goal must not name a club player.
      { fixtureId, kind: "goal", minute: 88, forGoldenQueens: false, playerId: scorer, relatedPlayerId: assist },
    ]);

    const detail = await findFixtureDetail(testDb.db, "2026-12-12-opponents-fc", now);
    const events = detail?.events.map(({ kind, minute, addedTime, side, subject, related, note }) => ({
      kind,
      minute,
      addedTime,
      side,
      subject,
      related,
      note,
    }));

    expect(events).toEqual([
      { kind: "goal", minute: 12, addedTime: null, side: "club", subject: { name: "Abena Asante", slug: "public-scorer" }, related: { name: "Kosi", slug: "public-assist" }, note: "Header from a corner" },
      { kind: "goal", minute: 30, addedTime: null, side: "opponent", subject: { name: "Opponent Striker", slug: null }, related: null, note: null },
      { kind: "goal", minute: 45, addedTime: null, side: "club", subject: { name: "Abena Asante", slug: "public-scorer" }, related: null, note: null },
      { kind: "yellow_card", minute: 45, addedTime: 2, side: "club", subject: null, related: null, note: null },
      { kind: "goal", minute: 60, addedTime: null, side: "club", subject: null, related: null, note: null },
      { kind: "own_goal", minute: 70, addedTime: null, side: "club", subject: { name: "Opponent Defender", slug: null }, related: null, note: null },
      { kind: "own_goal", minute: 80, addedTime: null, side: "opponent", subject: null, related: null, note: null },
      { kind: "goal", minute: 88, addedTime: null, side: "opponent", subject: null, related: null, note: null },
      { kind: "note", minute: null, addedTime: null, side: "club", subject: null, related: null, note: "Played in heavy rain" },
    ]);
  });

  it("names only players whose demo flag matches the match", async () => {
    const demoPlayer = await insertPlayer({ slug: "demo-player", isDemo: true, ...publicProfile });
    const realPlayer = await insertPlayer({ slug: "real-player", ...publicProfile });
    const realMatch = await insertFixture();
    const demoMatch = await insertFixture({ slug: "demo-match", isDemo: true });
    for (const fixtureId of [realMatch, demoMatch]) {
      await testDb.db.insert(fixtureEvents).values([
        { fixtureId, kind: "goal", minute: 5, playerId: demoPlayer },
        { fixtureId, kind: "goal", minute: 9, playerId: realPlayer, note: "Invented detail" },
      ]);
      await testDb.db.insert(fixtureSquadMembers).values([
        { fixtureId, playerId: demoPlayer, sortOrder: 1 },
        { fixtureId, playerId: realPlayer, sortOrder: 2 },
      ]);
    }

    const real = await findFixtureDetail(testDb.db, "2026-12-12-opponents-fc", now);
    const demo = await findFixtureDetail(testDb.db, "demo-match", now);

    expect(real?.events.map((event) => event.subject?.slug ?? null)).toEqual([null, "real-player"]);
    expect(real?.squad.starters.map((member) => member.slug)).toEqual(["real-player"]);
    expect(real?.squad.hasUnlisted).toBe(true);
    expect(demo?.events.map((event) => event.subject?.slug ?? null)).toEqual(["demo-player", null]);
    expect(demo?.events[1]?.note).toBeNull();
    expect(demo?.squad.starters.map((member) => member.slug)).toEqual(["demo-player"]);
    expect(demo?.squad.hasUnlisted).toBe(true);
  });

  it("lists the matchday squad by role and order, with the match shirt number and captain", async () => {
    const keeper = await insertPlayer({ slug: "keeper", position: "goalkeeper", shirtNumber: 1, ...publicProfile });
    const captain = await insertPlayer({ slug: "captain", position: "midfielder", shirtNumber: 8, ...publicProfile });
    const sub = await insertPlayer({ slug: "sub", shirtNumber: 14, ...publicProfile });
    const scheduled = await insertPlayer({ slug: "scheduled", ...publicProfile, publishedAt: new Date("2027-01-01T00:00:00Z") });
    const fixtureId = await insertFixture();
    await testDb.db.insert(fixtureSquadMembers).values([
      { fixtureId, playerId: sub, role: "substitute", sortOrder: 1 },
      { fixtureId, playerId: captain, role: "starter", sortOrder: 2, isCaptain: true, shirtNumber: 10 },
      { fixtureId, playerId: keeper, role: "starter", sortOrder: 1 },
      { fixtureId, playerId: scheduled, role: "substitute", sortOrder: 2 },
    ]);

    const detail = await findFixtureDetail(testDb.db, "2026-12-12-opponents-fc", now);

    expect(detail?.squad).toEqual({
      starters: [
        { slug: "keeper", name: "Ama keeper", shirtNumber: 1, position: "goalkeeper", isCaptain: false },
        { slug: "captain", name: "Ama captain", shirtNumber: 10, position: "midfielder", isCaptain: true },
      ],
      substitutes: [{ slug: "sub", name: "Ama sub", shirtNumber: 14, position: "forward", isCaptain: false }],
      hasUnlisted: true,
    });
  });
});
