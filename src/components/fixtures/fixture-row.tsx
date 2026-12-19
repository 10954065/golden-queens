import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "cn";
import { DemoBadge } from "@/components/feedback/demo-badge";
import {
  competitionLine,
  hasScore,
  MATCH_STATE_LABELS,
  matchOutcome,
  matchSides,
  matchState,
  matchTitle,
  VENUE_SIDE_LABELS,
  type MatchSide,
} from "@/features/fixtures/presentation";
import type { FixtureSummary } from "@/features/fixtures/repository";
import { formatKickoffTime, formatMatchDay, matchDayParts, toIsoString } from "@/lib/format";
import { MatchStateBadge, OutcomeBadge } from "./match-badges";
import { TeamCrest } from "./team-crest";

function TeamCell({ side, fixture, align }: { side: MatchSide; fixture: FixtureSummary; align: "end" | "start" }) {
  return (
    // Crest above the name on phones, so long names get the full column width.
    <div
      className={cn(
        "flex min-w-0 flex-col gap-2 sm:flex-row sm:items-center sm:gap-3",
        align === "end" ? "items-end text-right sm:flex-row-reverse" : "items-start",
      )}
    >
      <TeamCrest isClub={side.isClub} name={side.name} crest={side.isClub ? null : fixture.opponentCrest} size="sm" />
      <span className="min-w-0 font-display text-sm leading-tight font-bold text-balance hyphens-auto text-navy-950 uppercase [overflow-wrap:anywhere] sm:text-base">
        {side.name}
      </span>
    </div>
  );
}

/** Screen-reader summary for the row's link: teams, score or date, and state. */
function linkSummary(fixture: FixtureSummary): string {
  const { home, away } = matchSides(fixture);
  const state = matchState(fixture);
  const when = formatMatchDay(fixture.kickoffAt);
  if (hasScore(fixture)) {
    return `${home.name} ${home.goals}, ${away.name} ${away.goals}, ${MATCH_STATE_LABELS[state].toLowerCase()}, ${when}`;
  }
  const status = state === "upcoming" ? "" : `, ${MATCH_STATE_LABELS[state].toLowerCase()}`;
  return `${matchTitle(fixture)}, ${when}${status}`;
}

/**
 * One match in a fixture or result list. The whole card opens the match
 * page through a single stretched link, so keyboard users meet one stop.
 */
export function FixtureRow({ fixture }: { fixture: FixtureSummary }) {
  const state = matchState(fixture);
  const { home, away } = matchSides(fixture);
  const outcome = matchOutcome(fixture);
  const day = matchDayParts(fixture.kickoffAt);
  const competition = competitionLine(fixture);
  const showScore = hasScore(fixture);

  return (
    <article
      className={cn(
        "group relative grid gap-5 rounded-[4px] border border-navy-950/10 bg-white p-5 transition-[border-color,box-shadow] duration-300 sm:p-6",
        "hover:border-navy-950/30 hover:shadow-[0_22px_44px_-28px_rgb(10_22_51/0.5)]",
        "has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold-500",
        "lg:grid-cols-[8.5rem_minmax(0,1fr)_15rem] lg:items-center lg:gap-8",
        state === "cancelled" && "bg-ivory-100",
      )}
    >
      <div className="flex items-start justify-between gap-3 lg:flex-col lg:justify-start">
        <p className="flex flex-wrap items-baseline gap-x-2 lg:block">
          <time dateTime={toIsoString(fixture.kickoffAt)} className="flex items-baseline gap-x-1.5 lg:block">
            <span className="font-display text-xs font-semibold tracking-[0.14em] text-stone-600 uppercase lg:block">
              {day.weekday}
            </span>{" "}
            <span className="font-display text-xl font-extrabold text-navy-950 tabular lg:block lg:text-4xl lg:leading-none">
              {day.day}
            </span>{" "}
            <span className="font-display text-xs font-semibold tracking-[0.14em] text-stone-600 uppercase lg:mt-1 lg:block">
              {day.month} {day.year}
            </span>
          </time>
          <span className="text-sm text-stone-600 lg:mt-2 lg:block">
            {formatKickoffTime(fixture.kickoffAt, fixture.kickoffTimeTbc)}
          </span>
        </p>
        <div className="flex flex-wrap items-center justify-end gap-2 lg:mt-3 lg:justify-start">
          {outcome ? <OutcomeBadge outcome={outcome} /> : null}
          <MatchStateBadge state={state} />
          {/* From lg the full label sits in the wider meta column instead. */}
          {fixture.isDemo ? <DemoBadge compact className="lg:hidden" /> : null}
        </div>
      </div>

      <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-6">
        <TeamCell side={home} fixture={fixture} align="end" />
        <p
          aria-hidden
          className={cn(
            "min-w-14 text-center font-display font-extrabold tabular",
            showScore ? "text-2xl text-navy-950 sm:text-3xl" : "text-lg text-stone-400",
            state === "cancelled" && "line-through decoration-2",
          )}
        >
          {showScore ? (
            <>
              {home.goals}
              <span className="mx-1.5 text-stone-400">:</span>
              {away.goals}
            </>
          ) : (
            "VS"
          )}
        </p>
        <TeamCell side={away} fixture={fixture} align="start" />
      </div>

      <div className="flex flex-col gap-1.5 border-t border-navy-950/10 pt-4 text-sm lg:items-end lg:border-0 lg:pt-0 lg:text-right">
        {fixture.isDemo ? <DemoBadge className="mb-1 hidden lg:inline-flex" /> : null}
        {competition ? (
          <p className="font-display text-xs font-semibold tracking-[0.12em] text-navy-800 uppercase">{competition}</p>
        ) : null}
        <p className="text-stone-600">
          {VENUE_SIDE_LABELS[fixture.venueSide]} · {fixture.venueName ?? "Venue to be confirmed"}
        </p>
        {fixture.statusNote ? <p className="text-stone-600">{fixture.statusNote}</p> : null}
        <Link
          href={`/fixtures/${fixture.slug}`}
          className="mt-2 inline-flex items-center gap-1.5 font-display text-xs font-semibold tracking-[0.14em] text-navy-950 uppercase after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
        >
          Match details
          <span className="sr-only">: {linkSummary(fixture)}</span>
          <ArrowRight aria-hidden className="size-3.5 text-gold-700 transition-transform duration-300 group-hover:translate-x-1" />
        </Link>
      </div>
    </article>
  );
}
