import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { cn } from "cn";
import { DemoBadge } from "@/components/feedback/demo-badge";
import {
  competitionLine,
  hasScore,
  MATCH_STATE_LABELS,
  matchSides,
  matchState,
  matchTitle,
  type MatchSide,
} from "@/features/fixtures/presentation";
import type { FixtureSummary } from "@/features/fixtures/repository";
import { formatKickoffTime, formatMatchDay, toIsoString } from "@/lib/format";
import { MatchStateBadge } from "./match-badges";
import { TeamCrest } from "./team-crest";

function TeamMark({ side, fixture }: { side: MatchSide; fixture: FixtureSummary }) {
  return (
    <div className="flex min-w-0 flex-col items-center gap-3 text-center">
      <TeamCrest
        isClub={side.isClub}
        name={side.name}
        crest={side.isClub ? null : fixture.opponentCrest}
        size="md"
        surface="dark"
        className="sm:scale-125"
      />
      <span className="max-w-full font-display text-sm font-bold text-balance hyphens-auto uppercase [overflow-wrap:anywhere] sm:mt-2">{side.name}</span>
    </div>
  );
}

const linkClass =
  "inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200";

/**
 * A single match given the spotlight on a dark surface: the next fixture or
 * the latest result, with links to its match page and report.
 */
export function FixtureFeatureCard({
  fixture,
  label,
  className,
}: {
  fixture: FixtureSummary;
  label: string;
  className?: string;
}) {
  const state = matchState(fixture);
  const { home, away } = matchSides(fixture);
  const showScore = hasScore(fixture);
  const competition = competitionLine(fixture);
  const title = matchTitle(fixture);

  return (
    <article
      aria-label={`${label}: ${title}`}
      className={cn(
        "surface-dark relative flex h-full flex-col overflow-hidden rounded-[4px] border border-white/12 bg-navy-900/80 p-7 text-ivory-50 sm:p-9",
        className,
      )}
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="eyebrow text-gold-300">{label}</p>
        <MatchStateBadge state={state} surface="dark" />
        {fixture.isDemo ? <DemoBadge /> : null}
      </div>
      {competition ? <p className="mt-2 text-sm text-navy-200">{competition}</p> : null}

      <div className="mt-8 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-4">
        <TeamMark side={home} fixture={fixture} />
        <div className="text-center">
          {showScore ? (
            <p className="font-display text-6xl font-extrabold tabular">
              <span className="sr-only">Score: {home.name} </span>
              {home.goals}
              <span aria-hidden className="mx-2 text-navy-300">
                :
              </span>
              <span className="sr-only">, {away.name} </span>
              {away.goals}
            </p>
          ) : (
            <p aria-hidden className="font-display text-4xl font-extrabold text-navy-200">
              VS
            </p>
          )}
          {state === "result" ? (
            <p className="eyebrow mt-1 text-[0.6rem] text-navy-300">{MATCH_STATE_LABELS.result}</p>
          ) : null}
        </div>
        <TeamMark side={away} fixture={fixture} />
      </div>

      <dl className="mt-auto grid gap-3 border-t border-white/10 pt-6 text-sm text-navy-100 sm:grid-cols-2">
        <div>
          <dt className="sr-only">Date and kick-off</dt>
          <dd className="flex items-center gap-2.5">
            <CalendarDays aria-hidden className="size-4 shrink-0 text-gold-400" />
            <time dateTime={toIsoString(fixture.kickoffAt)}>
              {formatMatchDay(fixture.kickoffAt)} · {formatKickoffTime(fixture.kickoffAt, fixture.kickoffTimeTbc)}
            </time>
          </dd>
        </div>
        <div>
          <dt className="sr-only">Venue</dt>
          <dd className="flex items-center gap-2.5">
            <MapPin aria-hidden className="size-4 shrink-0 text-gold-400" />
            {fixture.venueName ?? "Venue to be confirmed"}
          </dd>
        </div>
      </dl>
      {fixture.statusNote ? <p className="mt-4 text-sm text-navy-200">{fixture.statusNote}</p> : null}
      <div className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
        <Link href={`/fixtures/${fixture.slug}`} className={linkClass}>
          Match details<span className="sr-only">: {title}</span> <ArrowRight aria-hidden className="size-3.5" />
        </Link>
        {fixture.reportSlug ? (
          <Link href={`/news/${fixture.reportSlug}`} className={linkClass}>
            Match report<span className="sr-only">: {title}</span> <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        ) : null}
      </div>
    </article>
  );
}
