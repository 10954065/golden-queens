import { POSITION_ORDER, SQUAD_ORDER } from "@/features/players/labels";
import type { PlayerCard, PlayerPosition, SquadGroup } from "@/features/players/repository";

export type PositionFilter = PlayerPosition | "all";
export type SquadFilter = SquadGroup | "all";

export interface SquadFilters {
  position: PositionFilter;
  squad: SquadFilter;
  query: string;
}

export const DEFAULT_SQUAD_FILTERS: SquadFilters = { position: "all", squad: "all", query: "" };

/** Long enough for any name; longer input is truncated rather than trusted. */
export const MAX_QUERY_LENGTH = 60;

const POSITIONS = new Set<string>(POSITION_ORDER);
const SQUADS = new Set<string>(SQUAD_ORDER);

/** Lower-case and strip accents, so "abena" matches "Abéna". */
function normalise(value: string): string {
  return value.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLocaleLowerCase("en-GB").trim();
}

/** A query matches the start of any word of the name, or the exact shirt number ("7" or "#7"). */
export function matchesQuery(player: Pick<PlayerCard, "displayName" | "shirtNumber">, query: string): boolean {
  const needle = normalise(query).replace(/^#/, "");
  if (!needle) return true;
  if (/^\d+$/.test(needle)) return player.shirtNumber === Number(needle);
  const name = normalise(player.displayName);
  return name.startsWith(needle) || name.split(/[\s'-]+/).some((word) => word.startsWith(needle));
}

export function filterSquad(players: readonly PlayerCard[], filters: SquadFilters): PlayerCard[] {
  return players.filter(
    (player) =>
      (filters.position === "all" || player.position === filters.position) &&
      (filters.squad === "all" || player.squad === filters.squad) &&
      matchesQuery(player, filters.query),
  );
}

export interface PositionGroup {
  position: PlayerPosition;
  players: PlayerCard[];
}

/** Players grouped goalkeepers → forwards, keeping their order and skipping empty groups. */
export function groupByPosition(players: readonly PlayerCard[]): PositionGroup[] {
  return POSITION_ORDER.map((position) => ({
    position,
    players: players.filter((player) => player.position === position),
  })).filter((group) => group.players.length > 0);
}

/** Squad groups that actually have players, in display order. */
export function presentSquads(players: readonly PlayerCard[]): SquadGroup[] {
  const present = new Set(players.map((player) => player.squad));
  return SQUAD_ORDER.filter((squad) => present.has(squad));
}

/** Reads filters from a URL query string. Unknown values fall back to the defaults. */
export function parseSquadSearch(search: string): SquadFilters {
  const params = new URLSearchParams(search);
  const position = params.get("position") ?? "";
  const squad = params.get("squad") ?? "";
  return {
    position: POSITIONS.has(position) ? (position as PlayerPosition) : "all",
    squad: SQUADS.has(squad) ? (squad as SquadGroup) : "all",
    query: (params.get("q") ?? "").slice(0, MAX_QUERY_LENGTH),
  };
}

/** The query string for a set of filters ("" when nothing is filtered). */
export function toSquadSearch(filters: SquadFilters): string {
  const params = new URLSearchParams();
  if (filters.position !== "all") params.set("position", filters.position);
  if (filters.squad !== "all") params.set("squad", filters.squad);
  const query = filters.query.trim();
  if (query) params.set("q", query);
  const value = params.toString();
  return value ? `?${value}` : "";
}

/**
 * Suggestions for the foot of a profile: players in the same position first,
 * topped up from the rest of the squad (both in squad order), so a profile is
 * never a dead end just because a player is the only one in her position.
 */
export function teammatesOf(
  players: readonly PlayerCard[],
  player: Pick<PlayerCard, "id" | "position">,
  limit: number,
): PlayerCard[] {
  const others = players.filter((other) => other.id !== player.id);
  const samePosition = others.filter((other) => other.position === player.position);
  const rest = others.filter((other) => other.position !== player.position);
  return [...samePosition, ...rest].slice(0, Math.max(0, limit));
}

export function isFiltered(filters: SquadFilters): boolean {
  return filters.position !== "all" || filters.squad !== "all" || filters.query.trim() !== "";
}
