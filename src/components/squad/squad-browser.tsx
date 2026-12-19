"use client";

import { useEffect, useId, useMemo, useRef, useState, type ChangeEvent } from "react";
import { Search, X } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { FilterPills, type FilterOption } from "@/components/ui/filter-pills";
import { POSITION_GROUP_LABELS, POSITION_ORDER, SQUAD_LABELS } from "@/features/players/labels";
import type { PlayerCard } from "@/features/players/repository";
import { SquadPlayerCard } from "./player-card";
import {
  DEFAULT_SQUAD_FILTERS,
  MAX_QUERY_LENGTH,
  filterSquad,
  groupByPosition,
  isFiltered,
  parseSquadSearch,
  presentSquads,
  toSquadSearch,
  type PositionFilter,
  type SquadFilter,
  type SquadFilters,
} from "./squad-filter-utils";

/**
 * Filterable, searchable squad. The server-rendered HTML always lists the
 * full squad (good for search engines and visitors without JavaScript);
 * filters restored from the URL apply once the page is interactive.
 */
export function SquadBrowser({ players }: { players: readonly PlayerCard[] }) {
  const [filters, setFilters] = useState<SquadFilters>(DEFAULT_SQUAD_FILTERS);
  const searchId = useId();
  const searchRef = useRef<HTMLInputElement>(null);

  // Restore a shared or reloaded filter from the address bar (an external system).
  useEffect(() => {
    const fromUrl = parseSquadSearch(window.location.search);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off sync from the URL after hydration
    if (isFiltered(fromUrl)) setFilters(fromUrl);
  }, []);

  function update(next: SquadFilters) {
    setFilters(next);
    window.history.replaceState(null, "", `${window.location.pathname}${toSquadSearch(next)}`);
  }

  const squads = useMemo(() => presentSquads(players), [players]);
  const visible = useMemo(() => filterSquad(players, filters), [players, filters]);
  const groups = useMemo(() => groupByPosition(visible), [visible]);

  const positionOptions = useMemo<FilterOption<PositionFilter>[]>(() => {
    const pool = filterSquad(players, { ...filters, position: "all" });
    return [
      { value: "all", label: "All", count: pool.length },
      ...POSITION_ORDER.map((position) => ({
        value: position,
        label: POSITION_GROUP_LABELS[position],
        count: pool.filter((player) => player.position === position).length,
      })),
    ];
  }, [players, filters]);

  const squadOptions: FilterOption<SquadFilter>[] = [
    { value: "all", label: "All squads" },
    ...squads.map((squad) => ({ value: squad, label: SQUAD_LABELS[squad] })),
  ];

  const filtered = isFiltered(filters);
  const summary = filtered
    ? `Showing ${visible.length} of ${players.length} ${players.length === 1 ? "player" : "players"}`
    : `${players.length} ${players.length === 1 ? "player" : "players"}`;

  return (
    <div>
      <form
        role="search"
        aria-label="Search the squad"
        onSubmit={(event) => event.preventDefault()}
        className="flex flex-col gap-5 border-y border-navy-950/10 py-6 lg:flex-row lg:items-center lg:justify-between"
      >
        <div className="flex flex-col gap-4">
          <FilterPills
            legend="Filter by position"
            name="position"
            options={positionOptions}
            value={filters.position}
            onChange={(position) => update({ ...filters, position })}
          />
          {squads.length > 1 ? (
            <FilterPills
              legend="Filter by squad"
              name="squad"
              options={squadOptions}
              value={filters.squad}
              onChange={(squad) => update({ ...filters, squad })}
            />
          ) : null}
        </div>
        <div className="relative w-full lg:max-w-xs">
          <label htmlFor={searchId} className="sr-only">
            Search players by name or shirt number
          </label>
          <Search aria-hidden className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-stone-500" />
          <input
            ref={searchRef}
            id={searchId}
            type="search"
            inputMode="search"
            autoComplete="off"
            maxLength={MAX_QUERY_LENGTH}
            placeholder="Name or number"
            value={filters.query}
            onChange={(event: ChangeEvent<HTMLInputElement>) => update({ ...filters, query: event.target.value })}
            className="h-12 w-full rounded-full border border-navy-950/15 bg-white pr-4 pl-11 text-sm text-navy-950 placeholder:text-stone-500 focus-visible:border-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
          />
        </div>
      </form>

      <div className="mt-6 flex items-center justify-between gap-4">
        <p aria-live="polite" className="text-sm text-stone-600">
          {summary}
        </p>
        {filtered ? (
          <button
            type="button"
            onClick={() => {
              update(DEFAULT_SQUAD_FILTERS);
              // This button unmounts once the filters clear; keep keyboard focus in the controls.
              searchRef.current?.focus();
            }}
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-display text-xs font-semibold tracking-[0.12em] text-crimson-700 uppercase hover:bg-crimson-50 focus-visible:outline-2 focus-visible:outline-gold-500"
          >
            <X aria-hidden className="size-3.5" />
            Clear filters
          </button>
        ) : null}
      </div>

      {groups.length ? (
        <div className="mt-10 space-y-16">
          {groups.map((group) => (
            <section key={group.position} aria-labelledby={`squad-${group.position}`}>
              <h2
                id={`squad-${group.position}`}
                className="flex items-baseline gap-3 font-display text-display-sm font-extrabold text-navy-950 uppercase"
              >
                {POSITION_GROUP_LABELS[group.position]}
                <span className="font-display text-2xl text-gold-600 tabular-nums">
                  <span className="sr-only">(</span>
                  {group.players.length}
                  <span className="sr-only">)</span>
                </span>
              </h2>
              <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
                {group.players.map((player, index) => (
                  <Reveal as="li" key={player.id} delay={Math.min(index, 7) * 0.05}>
                    <SquadPlayerCard player={player} />
                  </Reveal>
                ))}
              </ul>
            </section>
          ))}
        </div>
      ) : (
        <div className="mt-10 rounded-[4px] border border-dashed border-navy-950/20 px-6 py-14 text-center">
          <p className="font-display text-lg font-bold text-navy-950 uppercase">No players match</p>
          <p className="mt-2 text-sm text-stone-600">Try another position or search, or clear the filters.</p>
        </div>
      )}
    </div>
  );
}
