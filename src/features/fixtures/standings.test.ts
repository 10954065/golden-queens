import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { competitionStandings, competitions } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { listCompetitionTables } from "./standings";

/**
 * Competition tables appear only once the club publishes them with the date
 * they were correct on, exactly as entered (no computed points).
 */

let testDb: TestDatabase;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(competitionStandings);
  await testDb.db.delete(competitions);
});

async function insertCompetition(values: Partial<typeof competitions.$inferInsert> & { slug: string }): Promise<string> {
  const [row] = await testDb.db
    .insert(competitions)
    .values({ name: values.slug, ...values })
    .returning({ id: competitions.id });
  if (!row) throw new Error("competition insert failed");
  return row.id;
}

const row = { played: 2, won: 1, drawn: 1, lost: 0, goalsFor: 3, goalsAgainst: 1, points: 4 };

describe("listCompetitionTables", () => {
  it("lists only published tables that have rows, most recently updated first", async () => {
    const older = await insertCompetition({
      slug: "older-league",
      standingsStatus: "published",
      standingsAsOf: new Date("2026-11-01T00:00:00Z"),
    });
    const newer = await insertCompetition({
      slug: "newer-cup",
      kind: "cup",
      season: "2026/27",
      standingsStatus: "published",
      standingsAsOf: new Date("2026-12-01T00:00:00Z"),
      standingsSource: "Regional FA",
      isDemo: true,
    });
    const draft = await insertCompetition({ slug: "draft-league" });
    await insertCompetition({ slug: "empty-league", standingsStatus: "published", standingsAsOf: new Date("2026-12-10T00:00:00Z") });
    await testDb.db.insert(competitionStandings).values([
      { ...row, competitionId: older, position: 1, teamName: "Team A" },
      { ...row, competitionId: newer, position: 2, teamName: "Golden Queens", isGoldenQueens: true, note: "1 point deducted", points: 3 },
      { ...row, competitionId: newer, position: 1, teamName: "Team B" },
      { ...row, competitionId: draft, position: 1, teamName: "Hidden" },
    ]);

    const tables = await listCompetitionTables(testDb.db);

    expect(tables.map((table) => table.competition.slug)).toEqual(["newer-cup", "older-league"]);
    expect(tables[0]).toMatchObject({
      competition: { slug: "newer-cup", kind: "cup", season: "2026/27" },
      asOf: new Date("2026-12-01T00:00:00Z"),
      source: "Regional FA",
      isDemo: true,
    });
    expect(tables[0]?.rows).toEqual([
      { position: 1, teamName: "Team B", isGoldenQueens: false, played: 2, won: 1, drawn: 1, lost: 0, goalsFor: 3, goalsAgainst: 1, goalDifference: 2, points: 4, note: null },
      { position: 2, teamName: "Golden Queens", isGoldenQueens: true, played: 2, won: 1, drawn: 1, lost: 0, goalsFor: 3, goalsAgainst: 1, goalDifference: 2, points: 3, note: "1 point deducted" },
    ]);
  });

  it("returns nothing when no table is published", async () => {
    await insertCompetition({ slug: "draft-only" });
    expect(await listCompetitionTables(testDb.db)).toEqual([]);
  });
});
