"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { FilterPills, type FilterOption } from "@/components/ui/filter-pills";
import {
  ALL_COMPETITIONS,
  competitionOptions,
  filterByCompetition,
  parseCompetitionFilter,
  toCompetitionSearch,
  type CompetitionFilter,
} from "@/features/fixtures/fixture-filters";
import { groupByMonth } from "@/features/fixtures/presentation";
import type { FixtureSummary } from "@/features/fixtures/repository";
import { FixtureRow } from "./fixture-row";

const MAX_STAGGER_STEPS = 4;

function FixtureGroup({ id, title, fixtures }: { id: string; title: string; fixtures: readonly FixtureSummary[] }) {
  return (
    <section aria-labelledby={id}>
      <h2 id={id} className="flex items-baseline gap-3 font-display text-xl font-extrabold text-navy-950 uppercase sm:text-2xl">
        {title}
        <span className="text-base text-gold-700 tabular">
          <span className="sr-only">(</span>
          {fixtures.length}
          <span className="sr-only"> {fixtures.length === 1 ? "match" : "matches"})</span>
        </span>
      </h2>
      <ul className="mt-5 space-y-3">
        {fixtures.map((fixture, index) => (
          <Reveal as="li" key={fixture.id} y={16} delay={Math.min(index, MAX_STAGGER_STEPS) * 0.05}>
            <FixtureRow fixture={fixture} />
          </Reveal>
        ))}
      </ul>
    </section>
  );
}

/**
 * A fixture or result list grouped by month, with a competition filter when
 * the list spans more than one competition. The server-rendered HTML always
 * lists every match; a filter restored from the URL applies once the page is
 * interactive.
 */
export function FixtureBrowser({
  fixtures,
  mode,
}: {
  fixtures: readonly FixtureSummary[];
  mode: "upcoming" | "results";
}) {
  const baseId = useId();
  const competitions = useMemo(() => competitionOptions(fixtures), [fixtures]);
  const [filter, setFilter] = useState<CompetitionFilter>(ALL_COMPETITIONS);

  // Restore a shared or reloaded filter from the address bar (an external system).
  useEffect(() => {
    const fromUrl = parseCompetitionFilter(window.location.search, competitions);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off sync from the URL after hydration
    if (fromUrl !== ALL_COMPETITIONS) setFilter(fromUrl);
  }, [competitions]);

  function update(next: CompetitionFilter) {
    setFilter(next);
    window.history.replaceState(null, "", `${window.location.pathname}${toCompetitionSearch(next)}`);
  }

  const visible = filterByCompetition(fixtures, filter);
  // Postponed matches whose original date has passed wait for a new date; list them after the dated ones.
  const awaitingDate = mode === "upcoming" ? visible.filter((f) => f.status === "postponed" && f.isPast) : [];
  const dated = visible.filter((f) => !awaitingDate.includes(f));
  const groups = groupByMonth(dated);

  const options: FilterOption<CompetitionFilter>[] = [
    { value: ALL_COMPETITIONS, label: "All", count: fixtures.length },
    ...competitions,
  ];
  const noun = (count: number) => (count === 1 ? "match" : "matches");
  const summary =
    filter === ALL_COMPETITIONS
      ? `${fixtures.length} ${noun(fixtures.length)}`
      : `Showing ${visible.length} of ${fixtures.length} ${noun(fixtures.length)}`;

  return (
    <div>
      {competitions.length > 1 ? (
        <div className="flex flex-col gap-4 border-y border-navy-950/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills
            legend="Filter by competition"
            name={`${baseId}-competition`}
            options={options}
            value={filter}
            onChange={update}
          />
          <p aria-live="polite" className="shrink-0 text-sm text-stone-600">
            {summary}
          </p>
        </div>
      ) : null}

      <div className="mt-10 space-y-14">
        {groups.map((group) => (
          <FixtureGroup key={group.key} id={`${baseId}-${group.key}`} title={group.label} fixtures={group.items} />
        ))}
        {awaitingDate.length ? (
          <FixtureGroup id={`${baseId}-awaiting`} title="Awaiting a new date" fixtures={awaitingDate} />
        ) : null}
      </div>
    </div>
  );
}
