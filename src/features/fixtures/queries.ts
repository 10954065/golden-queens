import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { findLatestResult, findNextFixture, type FixtureSummary } from "./repository";

export interface MatchCentreData {
  next: FixtureSummary | null;
  latest: FixtureSummary | null;
}

const EMPTY: MatchCentreData = { next: null, latest: null };

/**
 * Next fixture and latest result. "Next" depends on the clock, so this uses
 * the `minutes` profile: still prerendered, refreshed at most every minute.
 */
export async function getMatchCentre(): Promise<MatchCentreData> {
  "use cache";
  cacheTag(CACHE_TAGS.fixtures, CACHE_TAGS.media);
  const result = await runPublicQuery("fixtures.matchCentre", EMPTY, async (db) => {
    const now = new Date();
    const [next, latest] = await Promise.all([findNextFixture(db, now), findLatestResult(db, now)]);
    return { next, latest };
  });
  if (result.ok) {
    cacheLife("minutes");
  } else {
    // Keep a failed read only briefly so an outage is not served for hours.
    cacheLife("seconds");
  }
  return result.value;
}
