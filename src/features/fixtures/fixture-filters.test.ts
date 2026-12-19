import { describe, expect, it } from "vitest";
import {
  ALL_COMPETITIONS,
  competitionOptions,
  filterByCompetition,
  OTHER_MATCHES,
  parseCompetitionFilter,
  toCompetitionSearch,
} from "./fixture-filters";

const league = { slug: "regional-league", name: "Regional League", shortName: "RL", kind: "league" as const, season: "2026/27" };
const cup = { slug: "city-cup", name: "City Cup", shortName: null, kind: "cup" as const, season: null };

const fixtures = [
  { id: "1", competition: null },
  { id: "2", competition: league },
  { id: "3", competition: cup },
  { id: "4", competition: league },
];

describe("competition filter", () => {
  it("offers each competition with its count, then matches outside any competition", () => {
    expect(competitionOptions(fixtures)).toEqual([
      { value: "regional-league", label: "RL 2026/27", count: 2 },
      { value: "city-cup", label: "City Cup", count: 1 },
      { value: OTHER_MATCHES, label: "Other matches", count: 1 },
    ]);
  });

  it("filters by competition, or shows everything", () => {
    expect(filterByCompetition(fixtures, "regional-league").map((f) => f.id)).toEqual(["2", "4"]);
    expect(filterByCompetition(fixtures, OTHER_MATCHES).map((f) => f.id)).toEqual(["1"]);
    expect(filterByCompetition(fixtures, ALL_COMPETITIONS)).toHaveLength(4);
  });

  it("round-trips through the URL and ignores values that are not offered", () => {
    const options = competitionOptions(fixtures);
    expect(toCompetitionSearch(ALL_COMPETITIONS)).toBe("");
    expect(parseCompetitionFilter(toCompetitionSearch("city-cup"), options)).toBe("city-cup");
    expect(parseCompetitionFilter("?competition=unknown", options)).toBe(ALL_COMPETITIONS);
    expect(parseCompetitionFilter("", options)).toBe(ALL_COMPETITIONS);
  });
});
