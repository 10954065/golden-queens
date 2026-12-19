import { CalendarDays, Clock, MapPin } from "lucide-react";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { Breadcrumbs, type Crumb } from "@/components/sections/breadcrumbs";
import {
  competitionLine,
  hasScore,
  isResultsListed,
  MATCH_STATE_LABELS,
  matchSides,
  matchState,
  matchTitle,
  VENUE_SIDE_LABELS,
  type MatchSide,
} from "@/features/fixtures/presentation";
import type { FixtureSummary } from "@/features/fixtures/repository";
import { formatKickoffTime, formatMatchDay, toIsoString } from "@/lib/format";
import { MatchStateBadge } from "./match-badges";
import { TeamCrest } from "./team-crest";

function HeroTeam({ side, fixture }: { side: MatchSide; fixture: FixtureSummary }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-4 text-center sm:gap-6">
      <TeamCrest
        isClub={side.isClub}
        name={side.name}
        crest={side.isClub ? null : fixture.opponentCrest}
        size="lg"
        surface="dark"
        className="max-sm:scale-75"
      />
      <span className="max-w-full font-display text-base leading-tight font-extrabold text-balance hyphens-auto uppercase [overflow-wrap:anywhere] sm:text-2xl lg:text-3xl">
        {side.name}
      </span>
    </div>
  );
}

/** "Full time: Golden Queens 2, Accra Ladies 1." for assistive technology. */
function scoreSummary(fixture: FixtureSummary): string | null {
  if (!hasScore(fixture)) return null;
  const { home, away } = matchSides(fixture);
  const state = matchState(fixture);
  const prefix = state === "live" ? "Live score" : MATCH_STATE_LABELS[state];
  return `${prefix}: ${home.name} ${home.goals}, ${away.name} ${away.goals}.`;
}

export function matchCrumbs(fixture: FixtureSummary): Crumb[] {
  return [
    { label: "Fixtures", href: "/fixtures" },
    ...(isResultsListed(fixture) ? [{ label: "Results", href: "/fixtures/results" }] : []),
    { label: matchTitle(fixture) },
  ];
}

/**
 * Match page opener: the scoreboard. The visual scoreboard is hidden from
 * assistive technology, which gets the heading and a one-line summary instead.
 */
export function MatchHero({ fixture }: { fixture: FixtureSummary }) {
  const state = matchState(fixture);
  const { home, away } = matchSides(fixture);
  const showScore = hasScore(fixture);
  const competition = competitionLine(fixture);
  const summary = scoreSummary(fixture);
  const centreLabel =
    state === "upcoming" ? formatKickoffTime(fixture.kickoffAt, fixture.kickoffTimeTbc) : MATCH_STATE_LABELS[state];

  return (
    <section className="surface-dark grain relative isolate overflow-hidden bg-navy-950 text-ivory-50">
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(55%_65%_at_50%_45%,rgb(47_75_148/0.45),transparent_75%)]"
      />
      <CrownMark className="pointer-events-none absolute -right-24 -bottom-26 -z-10 w-[34rem] text-white/[0.03]" />

      <div className="container-site pt-[calc(var(--header-h)+2.5rem)] pb-14 md:pb-20">
        <Breadcrumbs items={matchCrumbs(fixture)} />

        <div className="mt-10 flex flex-wrap items-center justify-center gap-3 text-center">
          <p className="eyebrow text-gold-300">{competition || "Match"}</p>
          <MatchStateBadge state={state} surface="dark" />
          {fixture.isDemo ? <DemoBadge /> : null}
        </div>

        <h1 className="sr-only">{matchTitle(fixture)}</h1>
        {summary ? <p className="sr-only">{summary}</p> : null}

        <div
          aria-hidden
          className="mx-auto mt-10 grid max-w-5xl grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3 sm:gap-10"
        >
          <HeroTeam side={home} fixture={fixture} />
          <div className="text-center">
            {showScore ? (
              <p className="font-display text-[clamp(3.25rem,11vw,8.5rem)] leading-none font-extrabold tabular">
                {home.goals}
                <span className="mx-[0.15em] text-navy-300">:</span>
                {away.goals}
              </p>
            ) : (
              <p className="font-display text-[clamp(2.25rem,7vw,5rem)] leading-none font-extrabold text-navy-300">VS</p>
            )}
            <p className="eyebrow mt-3 text-navy-200">{centreLabel}</p>
          </div>
          <HeroTeam side={away} fixture={fixture} />
        </div>

        <dl className="mx-auto mt-12 flex max-w-3xl flex-wrap items-center justify-center gap-x-8 gap-y-3 border-t border-white/12 pt-8 text-sm text-navy-100">
          <div>
            <dt className="sr-only">Date</dt>
            <dd className="flex items-center gap-2.5">
              <CalendarDays aria-hidden className="size-4 text-gold-400" />
              <time dateTime={toIsoString(fixture.kickoffAt)}>{formatMatchDay(fixture.kickoffAt)}</time>
            </dd>
          </div>
          <div>
            <dt className="sr-only">Kick-off</dt>
            <dd className="flex items-center gap-2.5">
              <Clock aria-hidden className="size-4 text-gold-400" />
              {formatKickoffTime(fixture.kickoffAt, fixture.kickoffTimeTbc)}
            </dd>
          </div>
          <div>
            <dt className="sr-only">Venue</dt>
            <dd className="flex items-center gap-2.5">
              <MapPin aria-hidden className="size-4 text-gold-400" />
              <span>
                {fixture.venueName ?? "Venue to be confirmed"}
                <span className="text-navy-300"> · {VENUE_SIDE_LABELS[fixture.venueSide]}</span>
              </span>
            </dd>
          </div>
        </dl>

        {fixture.statusNote ? (
          <p className="mx-auto mt-8 max-w-2xl rounded-[4px] border border-gold-400/30 bg-white/5 px-5 py-4 text-center text-sm text-navy-100">
            {fixture.statusNote}
          </p>
        ) : null}
      </div>
    </section>
  );
}
