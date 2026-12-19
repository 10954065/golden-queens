import { getSiteUrl, siteConfig } from "@/config/site";
import { toClubIsoDate } from "@/lib/format";
import type { JsonLdObject } from "@/lib/seo";
import { matchSides, matchTitle } from "./presentation";
import type { FixtureStatus, FixtureSummary } from "./repository";

const EVENT_STATUS: Record<FixtureStatus, string> = {
  scheduled: "https://schema.org/EventScheduled",
  live: "https://schema.org/EventScheduled",
  completed: "https://schema.org/EventScheduled",
  postponed: "https://schema.org/EventPostponed",
  cancelled: "https://schema.org/EventCancelled",
};

/**
 * schema.org SportsEvent for a published match. Demonstration matches get
 * none, so sample data is never presented to search engines as fact. A
 * kick-off time still to be confirmed is given as a date only.
 */
export function sportsEventJsonLd(fixture: FixtureSummary): JsonLdObject | null {
  if (fixture.isDemo) return null;
  const { home, away } = matchSides(fixture);
  const team = (side: typeof home) => ({ "@type": "SportsTeam", name: side.isClub ? siteConfig.name : side.name });
  return {
    "@context": "https://schema.org",
    "@type": "SportsEvent",
    name: matchTitle(fixture),
    sport: "Football",
    startDate: fixture.kickoffTimeTbc ? toClubIsoDate(fixture.kickoffAt) : fixture.kickoffAt.toISOString(),
    eventStatus: EVENT_STATUS[fixture.status],
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    url: new URL(`/fixtures/${fixture.slug}`, getSiteUrl()).toString(),
    homeTeam: team(home),
    awayTeam: team(away),
    ...(fixture.venueName ? { location: { "@type": "Place", name: fixture.venueName } } : {}),
  };
}
