import { and, asc, desc, eq, gte, inArray, lte } from "drizzle-orm";
import type { Database } from "@/db/client";
import { articles, competitions, fixtures, mediaAssets } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export type FixtureStatus = (typeof fixtures.status.enumValues)[number];
export type VenueSide = (typeof fixtures.venueSide.enumValues)[number];

export interface FixtureSummary {
  id: string;
  opponentName: string;
  opponentShortName: string | null;
  opponentCrest: PublicImage | null;
  kickoffAt: Date;
  kickoffTimeTbc: boolean;
  venueName: string | null;
  venueSide: VenueSide;
  status: FixtureStatus;
  statusNote: string | null;
  goalsFor: number | null;
  goalsAgainst: number | null;
  round: string | null;
  competition: { name: string; shortName: string | null } | null;
  reportSlug: string | null;
  isDemo: boolean;
}

/** A match still shows as "next" while it may be in progress. */
const LIVE_WINDOW_MS = 3 * 60 * 60 * 1000;

/** `now` hides match reports that are published but scheduled for later. */
function selectSummary(db: Database, now: Date) {
  return db
    .select({
      id: fixtures.id,
      opponentName: fixtures.opponentName,
      opponentShortName: fixtures.opponentShortName,
      kickoffAt: fixtures.kickoffAt,
      kickoffTimeTbc: fixtures.kickoffTimeTbc,
      venueName: fixtures.venueName,
      venueSide: fixtures.venueSide,
      status: fixtures.status,
      statusNote: fixtures.statusNote,
      goalsFor: fixtures.goalsFor,
      goalsAgainst: fixtures.goalsAgainst,
      round: fixtures.round,
      competitionName: competitions.name,
      competitionShortName: competitions.shortName,
      reportSlug: articles.slug,
      isDemo: fixtures.isDemo,
      ...publicImageColumns,
    })
    .from(fixtures)
    .leftJoin(competitions, eq(competitions.id, fixtures.competitionId))
    .leftJoin(mediaAssets, consentedImageOn(fixtures.opponentCrestId))
    .leftJoin(
      articles,
      and(eq(articles.id, fixtures.reportArticleId), eq(articles.status, "published"), lte(articles.publishedAt, now)),
    );
}

type SummaryRow = Awaited<ReturnType<typeof selectSummary>>[number];

function toSummary(row: SummaryRow): FixtureSummary {
  return {
    id: row.id,
    opponentName: row.opponentName,
    opponentShortName: row.opponentShortName,
    opponentCrest: toPublicImage(row),
    kickoffAt: row.kickoffAt,
    kickoffTimeTbc: row.kickoffTimeTbc,
    venueName: row.venueName,
    venueSide: row.venueSide,
    status: row.status,
    statusNote: row.statusNote,
    goalsFor: row.goalsFor,
    goalsAgainst: row.goalsAgainst,
    round: row.round,
    competition: row.competitionName ? { name: row.competitionName, shortName: row.competitionShortName } : null,
    reportSlug: row.reportSlug,
    isDemo: row.isDemo,
  };
}

/** The next published match that is scheduled or under way. */
export async function findNextFixture(db: Database, now: Date = new Date()): Promise<FixtureSummary | null> {
  const [row] = await selectSummary(db, now)
    .where(
      and(
        eq(fixtures.publishStatus, "published"),
        inArray(fixtures.status, ["scheduled", "live"]),
        gte(fixtures.kickoffAt, new Date(now.getTime() - LIVE_WINDOW_MS)),
      ),
    )
    .orderBy(asc(fixtures.kickoffAt))
    .limit(1);
  return row ? toSummary(row) : null;
}

/** The most recent published, completed match. */
export async function findLatestResult(db: Database, now: Date = new Date()): Promise<FixtureSummary | null> {
  const [row] = await selectSummary(db, now)
    .where(and(eq(fixtures.publishStatus, "published"), eq(fixtures.status, "completed")))
    .orderBy(desc(fixtures.kickoffAt))
    .limit(1);
  return row ? toSummary(row) : null;
}
