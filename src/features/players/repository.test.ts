import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { fixtureEvents, fixtures, mediaAssets, players } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import {
  findPlayerProfile,
  getPlayerMatchStats,
  listPlayerSlugs,
  listSquadPlayers,
  MAX_SQUAD_PLAYERS,
} from "./repository";

/**
 * The public squad read model. Guarantees: only published, consented and
 * already-due profiles appear; photos only with confirmed usage consent; no
 * consent records or private fields ever leave the repository.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const past = new Date("2026-12-01T12:00:00Z");
const consent = { publicationConsent: true, consentGivenBy: "guardian", consentRecordedAt: past } as const;
const published = { status: "published", publishedAt: past, ...consent } as const;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(fixtureEvents);
  await testDb.db.delete(fixtures);
  await testDb.db.delete(players);
  await testDb.db.delete(mediaAssets);
});

async function insertImage(consented: boolean): Promise<string> {
  const [row] = await testDb.db
    .insert(mediaAssets)
    .values({ kind: "image", url: `/uploads/${consented}.jpg`, altText: "Portrait", usageConsentConfirmed: consented })
    .returning({ id: mediaAssets.id });
  if (!row) throw new Error("image insert failed");
  return row.id;
}

async function insertPlayer(values: Partial<typeof players.$inferInsert> & { slug: string }) {
  const [row] = await testDb.db
    .insert(players)
    .values({ firstName: "Ama", lastName: values.slug, position: "midfielder", ...values })
    .returning({ id: players.id, isDemo: players.isDemo });
  if (!row) throw new Error("player insert failed");
  return row;
}

describe("listSquadPlayers", () => {
  it("lists only published, consented, due players in squad order", async () => {
    await insertPlayer({ slug: "academy-player", squad: "academy", ...published });
    await insertPlayer({ slug: "first-b", lastName: "Boateng", squad: "first_team", ...published });
    await insertPlayer({ slug: "first-a", lastName: "Asante", squad: "first_team", ...published });
    await insertPlayer({ slug: "draft-player" });
    await insertPlayer({ slug: "scheduled", ...published, publishedAt: new Date("2027-01-01T00:00:00Z") });
    await insertPlayer({ slug: "archived", ...published, status: "archived" });

    const squad = await listSquadPlayers(testDb.db, { now });

    expect(squad.map((player) => player.slug)).toEqual(["first-a", "first-b", "academy-player"]);
  });

  it("caps the limit at the squad maximum", async () => {
    await insertPlayer({ slug: "one", ...published });
    expect(await listSquadPlayers(testDb.db, { now, limit: MAX_SQUAD_PLAYERS * 10 })).toHaveLength(1);
  });
});

describe("listPlayerSlugs", () => {
  it("returns the slugs of public profiles only", async () => {
    await insertPlayer({ slug: "public-player", ...published });
    await insertPlayer({ slug: "hidden-player" });
    expect(await listPlayerSlugs(testDb.db, now)).toEqual(["public-player"]);
  });
});

describe("findPlayerProfile", () => {
  it("returns the public profile with a consented photo and no consent records", async () => {
    const photoId = await insertImage(true);
    await insertPlayer({
      slug: "abena-mensah",
      firstName: "Abena",
      lastName: "Mensah",
      knownAs: "Abby",
      position: "defender",
      positionDetail: "Centre-back",
      shirtNumber: 4,
      preferredFoot: "left",
      nationality: "Ghanaian",
      joinedOn: "2026-03-14",
      bio: "Bio",
      footballBackground: "Background",
      developmentFocus: "Focus",
      consentNote: "Signed form on file",
      photoId,
      ...published,
    });

    const profile = await findPlayerProfile(testDb.db, "abena-mensah", now);

    expect(profile).toMatchObject({
      displayName: "Abby",
      firstName: "Abena",
      lastName: "Mensah",
      position: "defender",
      positionDetail: "Centre-back",
      shirtNumber: 4,
      preferredFoot: "left",
      joinedOn: "2026-03-14",
      footballBackground: "Background",
      developmentFocus: "Focus",
      photo: { url: "/uploads/true.jpg", alt: "Portrait" },
    });
    const keys = Object.keys(profile ?? {});
    for (const privateKey of ["consentNote", "consentGivenBy", "consentRecordedAt", "publicationConsent", "status"]) {
      expect(keys).not.toContain(privateKey);
    }
  });

  it("hides a photo whose usage consent is not confirmed", async () => {
    await insertPlayer({ slug: "no-photo-consent", photoId: await insertImage(false), ...published });
    expect((await findPlayerProfile(testDb.db, "no-photo-consent", now))?.photo).toBeNull();
  });

  it("returns null for draft, scheduled and unknown profiles", async () => {
    await insertPlayer({ slug: "draft-profile" });
    await insertPlayer({ slug: "later", ...published, publishedAt: new Date("2027-02-01T00:00:00Z") });

    expect(await findPlayerProfile(testDb.db, "draft-profile", now)).toBeNull();
    expect(await findPlayerProfile(testDb.db, "later", now)).toBeNull();
    expect(await findPlayerProfile(testDb.db, "nobody", now)).toBeNull();
  });
});

describe("getPlayerMatchStats", () => {
  let fixtureCount = 0;

  async function insertFixture(values: Partial<typeof fixtures.$inferInsert> = {}) {
    fixtureCount += 1;
    const [row] = await testDb.db
      .insert(fixtures)
      .values({
        slug: `match-${fixtureCount}`,
        opponentName: "Opponents FC",
        kickoffAt: new Date("2026-11-01T15:00:00Z"),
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

  it("is null when nothing has been recorded, so no misleading zeros are shown", async () => {
    const player = await insertPlayer({ slug: "quiet", ...published });
    expect(await getPlayerMatchStats(testDb.db, player)).toBeNull();
  });

  it("counts goals and cards from completed, published matches only", async () => {
    const player = await insertPlayer({ slug: "scorer", ...published });
    const counted = await insertFixture();
    const draft = await insertFixture({ publishStatus: "draft" });
    const postponed = await insertFixture({ status: "postponed", goalsFor: null, goalsAgainst: null });
    await testDb.db.insert(fixtureEvents).values([
      { fixtureId: counted, kind: "goal", playerId: player.id },
      { fixtureId: counted, kind: "penalty_goal", playerId: player.id },
      { fixtureId: counted, kind: "yellow_card", playerId: player.id },
      { fixtureId: counted, kind: "own_goal", playerId: player.id },
      { fixtureId: counted, kind: "goal", playerId: player.id, forGoldenQueens: false },
      { fixtureId: draft, kind: "goal", playerId: player.id },
      { fixtureId: postponed, kind: "red_card", playerId: player.id },
    ]);

    expect(await getPlayerMatchStats(testDb.db, player)).toEqual({ goals: 2, yellowCards: 1, redCards: 0 });
  });

  it("never counts demonstration matches towards a real player", async () => {
    const real = await insertPlayer({ slug: "real-player", isDemo: false, ...published });
    const demo = await insertPlayer({ slug: "demo-player", isDemo: true, ...published });
    const demoFixture = await insertFixture({ isDemo: true });
    await testDb.db.insert(fixtureEvents).values([
      { fixtureId: demoFixture, kind: "goal", playerId: real.id },
      { fixtureId: demoFixture, kind: "goal", playerId: demo.id },
    ]);

    expect(await getPlayerMatchStats(testDb.db, real)).toBeNull();
    expect(await getPlayerMatchStats(testDb.db, demo)).toEqual({ goals: 1, yellowCards: 0, redCards: 0 });
  });
});
