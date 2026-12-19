import { describe, expect, it } from "vitest";
import type { FixtureSummary } from "./repository";
import { sportsEventJsonLd } from "./structured-data";

const fixture: FixtureSummary = {
  id: "1",
  slug: "2027-01-23-accra-ladies",
  opponentName: "Accra Ladies",
  opponentShortName: null,
  opponentCrest: null,
  kickoffAt: new Date("2027-01-23T15:00:00Z"),
  kickoffTimeTbc: false,
  venueName: "Tuba Astro Turf",
  venueSide: "home",
  status: "scheduled",
  statusNote: null,
  goalsFor: null,
  goalsAgainst: null,
  round: null,
  competition: null,
  reportSlug: null,
  isPast: false,
  isDemo: false,
};

describe("sportsEventJsonLd", () => {
  it("describes a published match with teams, time, status and venue", () => {
    expect(sportsEventJsonLd(fixture)).toMatchObject({
      "@type": "SportsEvent",
      name: "Golden Queens v Accra Ladies",
      startDate: "2027-01-23T15:00:00.000Z",
      eventStatus: "https://schema.org/EventScheduled",
      homeTeam: { "@type": "SportsTeam", name: "Golden Queens Sporting Club" },
      awayTeam: { "@type": "SportsTeam", name: "Accra Ladies" },
      location: { "@type": "Place", name: "Tuba Astro Turf" },
    });
    expect(sportsEventJsonLd(fixture)?.url).toMatch(/\/fixtures\/2027-01-23-accra-ladies$/);
  });

  it("gives only the date when the kick-off time is unconfirmed, and no location when the venue is unknown", () => {
    const data = sportsEventJsonLd({ ...fixture, kickoffTimeTbc: true, venueName: null, venueSide: "away" });
    expect(data).toMatchObject({ startDate: "2027-01-23", homeTeam: { name: "Accra Ladies" } });
    expect(data).not.toHaveProperty("location");
  });

  it("marks postponed and cancelled matches", () => {
    expect(sportsEventJsonLd({ ...fixture, status: "postponed" })?.eventStatus).toBe("https://schema.org/EventPostponed");
    expect(sportsEventJsonLd({ ...fixture, status: "cancelled" })?.eventStatus).toBe("https://schema.org/EventCancelled");
  });

  it("publishes nothing for demonstration matches", () => {
    expect(sportsEventJsonLd({ ...fixture, isDemo: true })).toBeNull();
  });
});
