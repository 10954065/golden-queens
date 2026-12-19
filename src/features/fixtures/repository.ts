import { and, asc, desc, eq, gte, inArray, lt, lte, ne, or, type SQL } from "drizzle-orm";
import type { Database } from "@/db/client";
import { articles, competitions, fixtures, mediaAssets } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export type FixtureStatus = (typeof fixtures.status.enumValues)[number];
export type VenueSide = (typeof fixtures.venueSide.enumValues)[number];
export type CompetitionKind = (typeof competitions.kind.enumValues)[number];

export interface CompetitionRef {
  slug: string;
  name: string;
  shortName: string | null;
  kind: CompetitionKind;
  season: string | null;
}

export interface FixtureSummary {
  id: string;
  slug: string;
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
  competition: CompetitionRef | null;
  reportSlug: string | null;
  /**
   * Kick-off was more than `LIVE_WINDOW_MS` ago. An unplayed match that is
   * past is awaiting its result (or, if postponed, a new date).
   */
  isPast: boolean;
  isDemo: boolean;
}

/** A match still counts as current (next, or live) for this long after kick-off. */
export const LIVE_WINDOW_MS = 3 * 60 * 60 * 1000;

/** Upper bound for public fixture lists; several seasons of matches fit comfortably. */
export const MAX_FIXTURES = 300;

/**
 * Every public fixture read starts here. `now` hides match reports that are
 * published but scheduled for later. The report and ticket columns are only
 * used by the match page; they are short and cheap to carry in lists.
 */
export function selectFixtures(db: Database, now: Date) {
  return db
    .select({
      id: fixtures.id,
      slug: fixtures.slug,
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
      ticketInfo: fixtures.ticketInfo,
      competitionSlug: competitions.slug,
      competitionName: competitions.name,
      competitionShortName: competitions.shortName,
      competitionKind: competitions.kind,
      competitionSeason: competitions.season,
      competitionIsDemo: competitions.isDemo,
      reportSlug: articles.slug,
      reportTitle: articles.title,
      reportExcerpt: articles.excerpt,
      reportBylineName: articles.bylineName,
      reportPublishedAt: articles.publishedAt,
      isDemo: fixtures.isDemo,
      ...publicImageColumns,
    })
    .from(fixtures)
    .leftJoin(competitions, eq(competitions.id, fixtures.competitionId))
    .leftJoin(mediaAssets, consentedImageOn(fixtures.opponentCrestId))
    // A report links only when it is due and shares the fixture's demo flag, so a
    // demonstration report never sits on a real match (or the reverse).
    .leftJoin(
      articles,
      and(
        eq(articles.id, fixtures.reportArticleId),
        eq(articles.status, "published"),
        lte(articles.publishedAt, now),
        eq(articles.isDemo, fixtures.isDemo),
      ),
    );
}

export type FixtureRow = Awaited<ReturnType<typeof selectFixtures>>[number];

function toCompetition(row: FixtureRow): CompetitionRef | null {
  if (!row.competitionSlug || !row.competitionName || !row.competitionKind) return null;
  return {
    slug: row.competitionSlug,
    name: row.competitionName,
    shortName: row.competitionShortName,
    kind: row.competitionKind,
    season: row.competitionSeason,
  };
}

export function toSummary(row: FixtureRow, now: Date): FixtureSummary {
  return {
    id: row.id,
    slug: row.slug,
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
    competition: toCompetition(row),
    reportSlug: row.reportSlug,
    isPast: row.kickoffAt.getTime() < now.getTime() - LIVE_WINDOW_MS,
    // A match in a demonstration competition is itself demonstration content.
    isDemo: row.isDemo || row.competitionIsDemo === true,
  };
}

function isPublished(): SQL {
  return eq(fixtures.publishStatus, "published");
}

/**
 * Upcoming and results split every published fixture between them, so no
 * match ever disappears from the site:
 * - upcoming: not completed, and either postponed (awaiting a new date) or
 *   kicking off no earlier than the live window;
 * - results: not postponed, and either completed or past the live window
 *   (shown as "result to follow" until the score is entered).
 */
function isUpcoming(now: Date): SQL {
  const cutoff = new Date(now.getTime() - LIVE_WINDOW_MS);
  return and(
    isPublished(),
    ne(fixtures.status, "completed"),
    or(eq(fixtures.status, "postponed"), gte(fixtures.kickoffAt, cutoff)),
  ) as SQL;
}

function isResult(now: Date): SQL {
  const cutoff = new Date(now.getTime() - LIVE_WINDOW_MS);
  return and(
    isPublished(),
    ne(fixtures.status, "postponed"),
    or(eq(fixtures.status, "completed"), lt(fixtures.kickoffAt, cutoff)),
  ) as SQL;
}

interface ListOptions {
  now?: Date;
  limit?: number;
}

/** Upcoming matches, soonest first. Postponed matches awaiting a new date come first (earliest original date). */
export async function listUpcomingFixtures(
  db: Database,
  { now = new Date(), limit = MAX_FIXTURES }: ListOptions = {},
): Promise<FixtureSummary[]> {
  const rows = await selectFixtures(db, now)
    .where(isUpcoming(now))
    .orderBy(asc(fixtures.kickoffAt), asc(fixtures.opponentName))
    .limit(Math.min(limit, MAX_FIXTURES));
  return rows.map((row) => toSummary(row, now));
}

/** Results and past matches, most recent first. */
export async function listResults(
  db: Database,
  { now = new Date(), limit = MAX_FIXTURES }: ListOptions = {},
): Promise<FixtureSummary[]> {
  const rows = await selectFixtures(db, now)
    .where(isResult(now))
    .orderBy(desc(fixtures.kickoffAt), asc(fixtures.opponentName))
    .limit(Math.min(limit, MAX_FIXTURES));
  return rows.map((row) => toSummary(row, now));
}

/** Slugs of the most recent published fixtures, for prerendering match pages. */
export async function listFixtureSlugs(db: Database): Promise<string[]> {
  const rows = await db
    .select({ slug: fixtures.slug })
    .from(fixtures)
    .where(isPublished())
    .orderBy(desc(fixtures.kickoffAt))
    .limit(MAX_FIXTURES);
  return rows.map((row) => row.slug);
}

/** The next published match that is scheduled or under way. */
export async function findNextFixture(db: Database, now: Date = new Date()): Promise<FixtureSummary | null> {
  const [row] = await selectFixtures(db, now)
    .where(
      and(
        isPublished(),
        inArray(fixtures.status, ["scheduled", "live"]),
        gte(fixtures.kickoffAt, new Date(now.getTime() - LIVE_WINDOW_MS)),
      ),
    )
    .orderBy(asc(fixtures.kickoffAt))
    .limit(1);
  return row ? toSummary(row, now) : null;
}

/** The most recent published, completed match. */
export async function findLatestResult(db: Database, now: Date = new Date()): Promise<FixtureSummary | null> {
  const [row] = await selectFixtures(db, now)
    .where(and(isPublished(), eq(fixtures.status, "completed")))
    .orderBy(desc(fixtures.kickoffAt))
    .limit(1);
  return row ? toSummary(row, now) : null;
}
