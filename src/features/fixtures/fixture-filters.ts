import type { FixtureSummary } from "./repository";

/**
 * Competition filter for fixture lists. The sentinel values contain an
 * underscore, which a competition slug can never contain, so they cannot
 * collide with a real competition.
 */
export const ALL_COMPETITIONS = "_all";
export const OTHER_MATCHES = "_other";

export type CompetitionFilter = string;

export interface CompetitionOption {
  value: CompetitionFilter;
  label: string;
  count: number;
}

type FilterableFixture = Pick<FixtureSummary, "competition">;

export function competitionKey(fixture: FilterableFixture): string {
  return fixture.competition?.slug ?? OTHER_MATCHES;
}

/** One option per competition in the list (first appearance order), then matches outside any competition. */
export function competitionOptions(fixtures: readonly FilterableFixture[]): CompetitionOption[] {
  const counts = fixtures.reduce((map, fixture) => {
    const key = competitionKey(fixture);
    const existing = map.get(key);
    const label = fixture.competition
      ? [fixture.competition.shortName ?? fixture.competition.name, fixture.competition.season]
          .filter(Boolean)
          .join(" ")
      : "Other matches";
    return new Map(map).set(key, { label, count: (existing?.count ?? 0) + 1 });
  }, new Map<string, { label: string; count: number }>());

  const options = [...counts.entries()].map(([value, { label, count }]) => ({ value, label, count }));
  return [
    ...options.filter((option) => option.value !== OTHER_MATCHES),
    ...options.filter((option) => option.value === OTHER_MATCHES),
  ];
}

export function filterByCompetition<T extends FilterableFixture>(fixtures: readonly T[], filter: CompetitionFilter): T[] {
  return filter === ALL_COMPETITIONS ? [...fixtures] : fixtures.filter((fixture) => competitionKey(fixture) === filter);
}

/** Reads `?competition=` from a URL query, accepting only values offered in the list. */
export function parseCompetitionFilter(search: string, options: readonly CompetitionOption[]): CompetitionFilter {
  const value = new URLSearchParams(search).get("competition");
  return value && options.some((option) => option.value === value) ? value : ALL_COMPETITIONS;
}

export function toCompetitionSearch(filter: CompetitionFilter): string {
  return filter === ALL_COMPETITIONS ? "" : `?${new URLSearchParams({ competition: filter }).toString()}`;
}
