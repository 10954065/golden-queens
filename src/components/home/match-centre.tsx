import Image from "next/image";
import Link from "next/link";
import { ArrowRight, CalendarDays, MapPin } from "lucide-react";
import { cn } from "cn";
import { Crest } from "@/components/brand/crest";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { getMatchCentre } from "@/features/fixtures/queries";
import type { FixtureSummary } from "@/features/fixtures/repository";
import { formatKickoffTime, formatMatchDay, toIsoString } from "@/lib/format";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0]?.toUpperCase())
    .join("");
}

function TeamMark({ fixture, side }: { fixture: FixtureSummary; side: "club" | "opponent" }) {
  if (side === "club") {
    return (
      <div className="flex flex-col items-center gap-3 text-center">
        <Crest size={64} decorative />
        <span className="font-display text-sm font-bold uppercase">Golden Queens</span>
      </div>
    );
  }
  return (
    <div className="flex flex-col items-center gap-3 text-center">
      {fixture.opponentCrest ? (
        <Image
          src={fixture.opponentCrest.url}
          alt=""
          width={64}
          height={64}
          className="size-16 object-contain"
        />
      ) : (
        <span
          aria-hidden
          className="flex size-16 items-center justify-center rounded-full border border-white/20 bg-white/5 font-display text-lg font-bold text-navy-100"
        >
          {initials(fixture.opponentShortName ?? fixture.opponentName)}
        </span>
      )}
      <span className="font-display text-sm font-bold uppercase">{fixture.opponentName}</span>
    </div>
  );
}

function FixtureCard({ fixture, kind }: { fixture: FixtureSummary; kind: "next" | "result" }) {
  const isAway = fixture.venueSide === "away";
  const homeGoals = isAway ? fixture.goalsAgainst : fixture.goalsFor;
  const awayGoals = isAway ? fixture.goalsFor : fixture.goalsAgainst;
  // A live match whose score has not been entered yet shows "VS", never an invented 0-0.
  const showScore =
    (fixture.status === "completed" || fixture.status === "live") && homeGoals != null && awayGoals != null;
  const label = kind === "next" ? "Next match" : "Latest result";
  const competition = [fixture.competition?.name, fixture.round].filter(Boolean).join(" · ");

  return (
    <article
      aria-label={`${label}: Golden Queens ${isAway ? "away to" : "versus"} ${fixture.opponentName}`}
      className="relative flex h-full flex-col overflow-hidden rounded-[4px] border border-white/12 bg-navy-900/80 p-7 sm:p-9"
    >
      <div className="flex flex-wrap items-center gap-3">
        <p className="eyebrow text-gold-300">{label}</p>
        {fixture.status === "live" ? (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-crimson-500 px-2.5 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.14em] text-white uppercase">
            <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-white" />
            Live
          </span>
        ) : null}
        {fixture.isDemo ? <DemoBadge /> : null}
      </div>
      {competition ? <p className="mt-2 text-sm text-navy-200">{competition}</p> : null}

      <div className="mt-8 grid grid-cols-[1fr_auto_1fr] items-center gap-4">
        <TeamMark fixture={fixture} side={isAway ? "opponent" : "club"} />
        <div className="text-center">
          {showScore ? (
            <p className="tabular font-display text-6xl font-extrabold">
              {homeGoals}
              <span className="mx-2 text-navy-300">:</span>
              {awayGoals}
            </p>
          ) : (
            <p className="font-display text-4xl font-extrabold text-navy-200">VS</p>
          )}
          {fixture.status === "completed" ? <p className="eyebrow mt-1 text-[0.6rem] text-navy-300">Full time</p> : null}
        </div>
        <TeamMark fixture={fixture} side={isAway ? "club" : "opponent"} />
      </div>

      <dl className="mt-auto grid gap-3 border-t border-white/10 pt-6 text-sm text-navy-100 sm:grid-cols-2">
        <div>
          <dt className="sr-only">Date and kickoff</dt>
          <dd className="flex items-center gap-2.5">
            <CalendarDays aria-hidden className="size-4 shrink-0 text-gold-400" />
            <time dateTime={toIsoString(fixture.kickoffAt)}>
              {formatMatchDay(fixture.kickoffAt)} · {formatKickoffTime(fixture.kickoffAt, fixture.kickoffTimeTbc)}
            </time>
          </dd>
        </div>
        {fixture.venueName ? (
          <div>
            <dt className="sr-only">Venue</dt>
            <dd className="flex items-center gap-2.5">
              <MapPin aria-hidden className="size-4 shrink-0 text-gold-400" />
              {fixture.venueName}
            </dd>
          </div>
        ) : null}
      </dl>
      {fixture.statusNote ? <p className="mt-4 text-sm text-navy-200">{fixture.statusNote}</p> : null}
      {kind === "result" && fixture.reportSlug ? (
        <Link
          href={`/news/${fixture.reportSlug}`}
          className="mt-5 inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200"
        >
          Read the match report <ArrowRight aria-hidden className="size-3.5" />
        </Link>
      ) : null}
    </article>
  );
}

function PendingCard({ title, body }: { title: string; body: string }) {
  return (
    <div className="flex h-full flex-col justify-center rounded-[4px] border border-dashed border-white/20 p-9">
      <p className="font-display text-lg font-bold uppercase">{title}</p>
      <p className="mt-2 text-sm leading-relaxed text-navy-200">{body}</p>
    </div>
  );
}

function MatchCentreEmpty() {
  return (
    <Reveal className="relative mt-14 overflow-hidden rounded-[4px] border border-white/12 bg-navy-900/70">
      <div className="grid items-center gap-10 p-8 sm:p-12 lg:grid-cols-[1.1fr_1fr]">
        <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-4 sm:gap-8">
          <div className="flex flex-col items-center gap-3 text-center">
            <Crest size={72} decorative />
            <span className="font-display text-sm font-bold uppercase">Golden Queens</span>
          </div>
          <span className="font-display text-5xl font-extrabold text-navy-300 sm:text-6xl">VS</span>
          <div className="flex flex-col items-center gap-3 text-center">
            <span
              aria-hidden
              className="flex size-[72px] items-center justify-center rounded-full border border-dashed border-white/25 font-display text-3xl text-navy-300"
            >
              ?
            </span>
            <span className="font-display text-sm font-bold text-navy-200 uppercase">To be announced</span>
          </div>
        </div>
        <div role="status">
          <h3 className="font-display text-display-sm font-extrabold uppercase">No fixtures announced yet</h3>
          <p className="mt-4 leading-relaxed text-navy-100">
            Confirmed fixtures and results will be published here as soon as they are arranged, along with any
            postponements or changes.
          </p>
          <Link
            href="#newsletter"
            className="mt-6 inline-flex items-center gap-2 font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase hover:text-gold-200"
          >
            Get announcements by email <ArrowRight aria-hidden className="size-3.5" />
          </Link>
        </div>
      </div>
    </Reveal>
  );
}

/** Next fixture and latest result from published match data, never invented. */
export async function MatchCentre() {
  const { next, latest } = await getMatchCentre();
  const hasData = Boolean(next || latest);

  return (
    <section
      aria-labelledby="match-centre-heading"
      className="surface-dark relative overflow-hidden bg-navy-950 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_15%_0%,rgb(47_75_148/0.35),transparent_70%)]"
      />
      <div className="relative container-site">
        <SectionHeading
          id="match-centre-heading"
          eyebrow="Match centre"
          title={
            <>
              Next match and <span className="text-gold-300">latest result</span>
            </>
          }
          action={
            <Link
              href="/fixtures"
              className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] uppercase"
            >
              <span className="link-underline">Fixtures &amp; results</span>
              <ArrowRight aria-hidden className="size-4 text-gold-300 transition-transform group-hover:translate-x-1" />
            </Link>
          }
        />
        {hasData ? (
          <div className={cn("mt-14 grid gap-4 lg:grid-cols-2")}>
            <Reveal>
              {next ? (
                <FixtureCard fixture={next} kind="next" />
              ) : (
                <PendingCard title="Next fixture to be announced" body="The next confirmed match will appear here." />
              )}
            </Reveal>
            <Reveal delay={0.08}>
              {latest ? (
                <FixtureCard fixture={latest} kind="result" />
              ) : (
                <PendingCard title="No results yet" body="Results will be published here after each confirmed match." />
              )}
            </Reveal>
          </div>
        ) : (
          <MatchCentreEmpty />
        )}
      </div>
    </section>
  );
}
