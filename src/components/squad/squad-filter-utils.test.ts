import { describe, expect, it } from "vitest";
import type { PlayerCard } from "@/features/players/repository";
import {
  DEFAULT_SQUAD_FILTERS,
  MAX_QUERY_LENGTH,
  filterSquad,
  groupByPosition,
  isFiltered,
  matchesQuery,
  parseSquadSearch,
  presentSquads,
  teammatesOf,
  toSquadSearch,
} from "./squad-filter-utils";

function card(id: string, values: Partial<PlayerCard> = {}): PlayerCard {
  return {
    id,
    slug: id,
    displayName: id,
    shirtNumber: null,
    position: "midfielder",
    positionDetail: null,
    squad: "first_team",
    photo: null,
    isDemo: false,
    ...values,
  };
}

const keeper = card("keeper", { displayName: "Efua Owusu", position: "goalkeeper", shirtNumber: 1 });
const defender = card("defender", { displayName: "Abéna Mensah-Ansah", position: "defender", shirtNumber: 4 });
const midfielder = card("midfielder", { displayName: "Akosua Boateng", shirtNumber: 8, squad: "development" });
const forward = card("forward", { displayName: "Ama Asante", position: "forward", shirtNumber: 9 });
const squad = [keeper, defender, midfielder, forward];

describe("matchesQuery", () => {
  it("matches the start of any word, ignoring case and accents", () => {
    expect(matchesQuery(defender, "abena")).toBe(true);
    expect(matchesQuery(defender, "ANSAH")).toBe(true);
    expect(matchesQuery(defender, "ensah")).toBe(false);
  });

  it("matches an exact shirt number, with or without #", () => {
    expect(matchesQuery(keeper, "1")).toBe(true);
    expect(matchesQuery(keeper, "#1")).toBe(true);
    expect(matchesQuery(forward, "1")).toBe(false);
  });

  it("matches everything for a blank query", () => {
    expect(matchesQuery(keeper, "   ")).toBe(true);
  });
});

describe("filterSquad and groupByPosition", () => {
  it("combines position, squad and search filters", () => {
    expect(filterSquad(squad, { ...DEFAULT_SQUAD_FILTERS, position: "forward" }).map((p) => p.id)).toEqual(["forward"]);
    expect(filterSquad(squad, { ...DEFAULT_SQUAD_FILTERS, squad: "development" }).map((p) => p.id)).toEqual([
      "midfielder",
    ]);
    expect(filterSquad(squad, { ...DEFAULT_SQUAD_FILTERS, query: "a", position: "forward" })).toHaveLength(1);
  });

  it("groups goalkeepers to forwards and skips empty positions", () => {
    const groups = groupByPosition([forward, keeper]);
    expect(groups.map((group) => group.position)).toEqual(["goalkeeper", "forward"]);
  });

  it("lists only the squad groups that have players", () => {
    expect(presentSquads(squad)).toEqual(["first_team", "development"]);
  });

  it("suggests players in the same position first, then the rest of the squad", () => {
    const team = [...squad, card("forward-2", { position: "forward" }), card("forward-3", { position: "forward" })];
    expect(teammatesOf(team, forward, 1).map((p) => p.id)).toEqual(["forward-2"]);
    expect(teammatesOf(team, forward, 4).map((p) => p.id)).toEqual(["forward-2", "forward-3", "keeper", "defender"]);
    expect(teammatesOf(team, keeper, 2).map((p) => p.id)).toEqual(["defender", "midfielder"]);
  });

  it("never suggests the player themself and copes with a squad of one", () => {
    expect(teammatesOf([keeper], keeper, 4)).toEqual([]);
    expect(teammatesOf(squad, keeper, 0)).toEqual([]);
  });
});

describe("URL state", () => {
  it("round-trips filters through the query string", () => {
    const filters = { position: "defender", squad: "academy", query: "ama " } as const;
    expect(toSquadSearch(filters)).toBe("?position=defender&squad=academy&q=ama");
    expect(parseSquadSearch("?position=defender&squad=academy&q=ama")).toEqual({ ...filters, query: "ama" });
    expect(toSquadSearch(DEFAULT_SQUAD_FILTERS)).toBe("");
  });

  it("ignores unknown values and truncates long searches", () => {
    const parsed = parseSquadSearch(`?position=striker&squad=<script>&q=${"x".repeat(200)}`);
    expect(parsed.position).toBe("all");
    expect(parsed.squad).toBe("all");
    expect(parsed.query).toHaveLength(MAX_QUERY_LENGTH);
  });

  it("reports whether any filter is active", () => {
    expect(isFiltered(DEFAULT_SQUAD_FILTERS)).toBe(false);
    expect(isFiltered({ ...DEFAULT_SQUAD_FILTERS, query: "  " })).toBe(false);
    expect(isFiltered({ ...DEFAULT_SQUAD_FILTERS, position: "goalkeeper" })).toBe(true);
  });
});
