import { describe, expect, it } from "vitest";
import {
  competitionLine,
  formatMinute,
  groupByMonth,
  hasScore,
  isResultsListed,
  matchOutcome,
  matchSides,
  matchState,
  matchTitle,
} from "./presentation";

describe("matchState", () => {
  it("describes each status, and unplayed matches past the live window as awaiting a result", () => {
    expect(matchState({ status: "scheduled", isPast: false })).toBe("upcoming");
    expect(matchState({ status: "scheduled", isPast: true })).toBe("awaiting_result");
    expect(matchState({ status: "live", isPast: false })).toBe("live");
    expect(matchState({ status: "live", isPast: true })).toBe("awaiting_result");
    expect(matchState({ status: "completed", isPast: true })).toBe("result");
    expect(matchState({ status: "postponed", isPast: true })).toBe("postponed");
    expect(matchState({ status: "cancelled", isPast: false })).toBe("cancelled");
  });
});

describe("isResultsListed", () => {
  it("lists completed and past unplayed matches as results, but keeps postponed matches with the fixtures", () => {
    expect(isResultsListed({ status: "completed", isPast: false })).toBe(true);
    expect(isResultsListed({ status: "scheduled", isPast: true })).toBe(true);
    expect(isResultsListed({ status: "cancelled", isPast: true })).toBe(true);
    expect(isResultsListed({ status: "postponed", isPast: true })).toBe(false);
    expect(isResultsListed({ status: "live", isPast: false })).toBe(false);
  });
});

describe("scores and outcomes", () => {
  it("shows a score only once both goals are entered for a live or completed match", () => {
    expect(hasScore({ status: "completed", goalsFor: 1, goalsAgainst: 0 })).toBe(true);
    expect(hasScore({ status: "live", goalsFor: 0, goalsAgainst: 0 })).toBe(true);
    expect(hasScore({ status: "live", goalsFor: null, goalsAgainst: null })).toBe(false);
    expect(hasScore({ status: "scheduled", goalsFor: null, goalsAgainst: null })).toBe(false);
  });

  it("gives the club's outcome for completed matches only", () => {
    expect(matchOutcome({ status: "completed", goalsFor: 3, goalsAgainst: 1 })).toBe("win");
    expect(matchOutcome({ status: "completed", goalsFor: 1, goalsAgainst: 1 })).toBe("draw");
    expect(matchOutcome({ status: "completed", goalsFor: 0, goalsAgainst: 2 })).toBe("loss");
    expect(matchOutcome({ status: "live", goalsFor: 2, goalsAgainst: 0 })).toBeNull();
  });
});

describe("matchSides and matchTitle", () => {
  const base = { opponentName: "Accra Ladies", goalsFor: 2, goalsAgainst: 1 };

  it("lists the home team first", () => {
    expect(matchSides({ ...base, venueSide: "home" })).toEqual({
      home: { name: "Golden Queens", isClub: true, goals: 2 },
      away: { name: "Accra Ladies", isClub: false, goals: 1 },
    });
    expect(matchSides({ ...base, venueSide: "away" }).home).toEqual({ name: "Accra Ladies", isClub: false, goals: 1 });
    expect(matchSides({ ...base, venueSide: "neutral" }).home.isClub).toBe(true);
  });

  it("writes the fixture as home v away", () => {
    expect(matchTitle({ opponentName: "Accra Ladies", venueSide: "home" })).toBe("Golden Queens v Accra Ladies");
    expect(matchTitle({ opponentName: "Accra Ladies", venueSide: "away" })).toBe("Accra Ladies v Golden Queens");
  });
});

describe("labels", () => {
  it("joins competition and round, skipping what is unknown", () => {
    const league = { slug: "league", name: "Regional League", shortName: null, kind: "league" as const, season: null };
    expect(competitionLine({ competition: league, round: "Matchday 3" })).toBe("Regional League · Matchday 3");
    expect(competitionLine({ competition: null, round: "Final" })).toBe("Final");
    expect(competitionLine({ competition: null, round: null })).toBe("");
  });

  it("formats event minutes with added time", () => {
    expect(formatMinute(45, 2)).toBe("45+2'");
    expect(formatMinute(90, null)).toBe("90'");
    expect(formatMinute(null, null)).toBe("");
  });
});

describe("groupByMonth", () => {
  it("groups consecutive matches by month in the club time zone, keeping their order", () => {
    const items = [
      { id: "a", kickoffAt: new Date("2026-12-31T23:30:00Z") },
      { id: "b", kickoffAt: new Date("2026-12-05T15:00:00Z") },
      { id: "c", kickoffAt: new Date("2027-01-02T15:00:00Z") },
    ];

    const groups = groupByMonth(items);

    expect(groups.map((group) => [group.label, group.items.map((item) => item.id)])).toEqual([
      ["December 2026", ["a", "b"]],
      ["January 2027", ["c"]],
    ]);
    expect(groups.map((group) => group.key)).toEqual(["2026-12-0", "2027-01-1"]);
  });
});
