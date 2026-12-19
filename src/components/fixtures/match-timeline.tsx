import Link from "next/link";
import { ArrowLeftRight, Info } from "lucide-react";
import { cn } from "cn";
import type { FixtureDetail, MatchEvent, MatchPerson } from "@/features/fixtures/match-detail";
import { CLUB_TEAM_NAME, EVENT_LABELS, formatMinute, matchSides } from "@/features/fixtures/presentation";

function Person({ person }: { person: MatchPerson }) {
  if (!person.slug) return <>{person.name}</>;
  return (
    <Link href={`/team/${person.slug}`} className="link-underline">
      {person.name}
    </Link>
  );
}

function BallMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 24 24" className={cn("size-5", className)} fill="none">
      <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 7.6l3.6 2.6-1.4 4.3H9.8L8.4 10.2z" fill="currentColor" />
    </svg>
  );
}

function EventMark({ kind }: { kind: MatchEvent["kind"] }) {
  switch (kind) {
    case "goal":
    case "penalty_goal":
      return <BallMark className="text-navy-950" />;
    case "own_goal":
      return <BallMark className="text-crimson-600" />;
    case "yellow_card":
      return <span aria-hidden className="mx-1 h-[1.1rem] w-3 rotate-6 rounded-[2px] bg-gold-400" />;
    case "red_card":
      return <span aria-hidden className="mx-1 h-[1.1rem] w-3 rotate-6 rounded-[2px] bg-crimson-600" />;
    case "substitution":
      return <ArrowLeftRight aria-hidden className="size-5 text-navy-700" />;
    case "note":
      return <Info aria-hidden className="size-5 text-navy-700" />;
  }
}

/** The main line of an event. Without a name that may be shown, the team stands in. */
function EventDetail({ event, teamName }: { event: MatchEvent; teamName: string }) {
  if (event.kind === "substitution") {
    if (!event.subject && !event.related) return <p className="font-semibold">{teamName}</p>;
    return (
      <>
        {event.subject ? (
          <p className="font-semibold">
            On: <Person person={event.subject} />
          </p>
        ) : null}
        {event.related ? (
          <p className="text-stone-600">
            Off: <Person person={event.related} />
          </p>
        ) : null}
      </>
    );
  }
  return (
    <>
      <p className="font-semibold">{event.subject ? <Person person={event.subject} /> : teamName}</p>
      {event.related ? (
        <p className="text-stone-600">
          Assist: <Person person={event.related} />
        </p>
      ) : null}
    </>
  );
}

/**
 * Recorded match events in order. On wide screens each event sits on its
 * team's side of a central minute line; on small screens they stack.
 */
export function MatchTimeline({ fixture }: { fixture: FixtureDetail }) {
  const timed = fixture.events.filter((event) => event.kind !== "note");
  const notes = fixture.events.filter((event) => event.kind === "note" && event.note);
  if (timed.length === 0 && notes.length === 0) return null;

  const { home } = matchSides(fixture);
  const teamName = (event: MatchEvent) => (event.side === "club" ? CLUB_TEAM_NAME : fixture.opponentName);
  const isHomeSide = (event: MatchEvent) => (event.side === "club") === home.isClub;

  return (
    <section aria-labelledby="match-events-heading">
      <h2 id="match-events-heading" className="font-display text-display-sm font-extrabold text-navy-950 uppercase">
        Match events
      </h2>

      {timed.length ? (
        <ol className="relative mt-8 space-y-3 md:before:absolute md:before:inset-y-0 md:before:left-1/2 md:before:w-px md:before:bg-navy-950/10">
          {timed.map((event) => {
            const homeSide = isHomeSide(event);
            return (
              <li
                key={event.id}
                className="relative grid grid-cols-[3.25rem_minmax(0,1fr)] items-start gap-3 md:grid-cols-[minmax(0,1fr)_4.5rem_minmax(0,1fr)] md:gap-6"
              >
                <span className="rounded-full bg-navy-950 py-1 text-center font-display text-xs font-bold text-ivory-50 tabular md:col-start-2 md:row-start-1">
                  {formatMinute(event.minute, event.addedTime) || (
                    <>
                      <span aria-hidden>·</span>
                      <span className="sr-only">Time not recorded</span>
                    </>
                  )}
                </span>
                <div
                  className={cn(
                    "flex items-start gap-3 rounded-[4px] border border-navy-950/10 bg-white px-4 py-3",
                    homeSide ? "md:col-start-1 md:row-start-1 md:flex-row-reverse md:text-right" : "md:col-start-3 md:row-start-1",
                  )}
                >
                  <span className="mt-0.5 flex shrink-0 justify-center">
                    <EventMark kind={event.kind} />
                  </span>
                  <div className="min-w-0 text-sm text-navy-950">
                    <p className="font-display text-[0.68rem] font-semibold tracking-[0.12em] text-stone-600 uppercase">
                      {EVENT_LABELS[event.kind]}
                      {/* An own goal sits with the side it was credited to, so say "for". */}
                      <span className="md:sr-only">
                        {event.kind === "own_goal" ? " for " : ", "}
                        {teamName(event)}
                      </span>
                    </p>
                    <EventDetail event={event} teamName={teamName(event)} />
                    {event.note ? <p className="mt-1 text-stone-600">{event.note}</p> : null}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      ) : null}

      {notes.length ? (
        <div className="mt-8 rounded-[4px] border border-navy-950/10 bg-ivory-100 px-5 py-4">
          <h3 className="font-display text-xs font-semibold tracking-[0.14em] text-navy-800 uppercase">Match notes</h3>
          <ul className="mt-2 space-y-1.5 text-sm text-navy-950">
            {notes.map((event) => (
              <li key={event.id}>
                {event.minute != null ? (
                  <span className="mr-2 font-display font-bold tabular">{formatMinute(event.minute, event.addedTime)}</span>
                ) : null}
                {event.note}
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
