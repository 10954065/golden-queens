import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { findFixtureDetail, type FixtureDetail } from "./match-detail";
import {
  findLatestResult,
  findNextFixture,
  listFixtureSlugs,
  listResults,
  listUpcomingFixtures,
  type FixtureSummary,
} from "./repository";
import { listCompetitionTables, type CompetitionTable } from "./standings";

/*
 * Cached public reads for the match centre. Competition tables also carry the
 * `fixtures` tag: admin edits to competitions, standings, fixtures, match
 * events or squads must call updateTag(CACHE_TAGS.fixtures).
 */

/**
 * For reads whose answer moves with the clock (which match is next, which
 * have gone past): still prerendered, refreshed at most every minute. A
 * failed read is kept only briefly so an outage is not served for long.
 */
function cacheForClock(ok: boolean) {
  if (ok) {
    cacheLife("minutes");
  } else {
    cacheLife("seconds");
  }
}

function cacheForContent(ok: boolean) {
  if (ok) {
    cacheLife("hours");
  } else {
    cacheLife("seconds");
  }
}

export interface MatchCentreData {
  next: FixtureSummary | null;
  latest: FixtureSummary | null;
}

const EMPTY: MatchCentreData = { next: null, latest: null };

/** Next fixture and latest result, for the homepage. */
export async function getMatchCentre(): Promise<MatchCentreData> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures, CACHE_TAGS.media, CACHE_TAGS.articles);
  const result = await runPublicQuery("fixtures.matchCentre", EMPTY, async (db) => {
    const now = new Date();
    const [next, latest] = await Promise.all([findNextFixture(db, now), findLatestResult(db, now)]);
    return { next, latest };
  });
  cacheForClock(result.ok);
  return result.value;
}

export interface FixtureListResult {
  fixtures: FixtureSummary[];
  /** False when the database could not be read; the page says so instead of showing an empty list. */
  ok: boolean;
}

export async function getUpcomingFixtures(): Promise<FixtureListResult> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures, CACHE_TAGS.media, CACHE_TAGS.articles);
  const result = await runPublicQuery("fixtures.upcoming", [], (db) => listUpcomingFixtures(db));
  cacheForClock(result.ok);
  return { fixtures: result.value, ok: result.ok };
}

export async function getResults(): Promise<FixtureListResult> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures, CACHE_TAGS.media, CACHE_TAGS.articles);
  const result = await runPublicQuery("fixtures.results", [], (db) => listResults(db));
  cacheForClock(result.ok);
  return { fixtures: result.value, ok: result.ok };
}

export async function getFixtureSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures);
  const result = await runPublicQuery("fixtures.slugs", [], (db) => listFixtureSlugs(db));
  cacheForContent(result.ok);
  return result.value;
}

export type FixtureLookup =
  | { status: "found"; fixture: FixtureDetail }
  | { status: "missing" }
  /** The database could not be read: show a temporary notice, never a 404. */
  | { status: "unavailable" };

export async function getFixtureDetail(slug: string): Promise<FixtureLookup> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures, CACHE_TAGS.players, CACHE_TAGS.media, CACHE_TAGS.articles);
  const result = await runPublicQuery<FixtureLookup>("fixtures.detail", { status: "unavailable" }, async (db) => {
    const fixture = await findFixtureDetail(db, slug);
    return fixture ? { status: "found", fixture } : { status: "missing" };
  });
  cacheForClock(result.ok);
  return result.value;
}

export interface CompetitionTablesResult {
  tables: CompetitionTable[];
  ok: boolean;
}

export async function getCompetitionTables(): Promise<CompetitionTablesResult> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures);
  const result = await runPublicQuery("fixtures.tables", [], (db) => listCompetitionTables(db));
  cacheForContent(result.ok);
  return { tables: result.value, ok: result.ok };
}
