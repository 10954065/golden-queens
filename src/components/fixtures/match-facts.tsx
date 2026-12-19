import type { FixtureDetail } from "@/features/fixtures/match-detail";
import {
  COMPETITION_KIND_LABELS,
  MATCH_STATE_LABELS,
  matchState,
  VENUE_SIDE_LABELS,
} from "@/features/fixtures/presentation";
import { formatKickoffTime, formatMatchDay } from "@/lib/format";

type Fact = { label: string; value: string };

function matchFacts(fixture: FixtureDetail): Fact[] {
  const competition = fixture.competition;
  const competitionDetail = competition
    ? [COMPETITION_KIND_LABELS[competition.kind], competition.season].filter(Boolean).join(", ")
    : null;
  const facts: (Fact | null)[] = [
    competition ? { label: "Competition", value: `${competition.name} (${competitionDetail})` } : null,
    fixture.round ? { label: "Round", value: fixture.round } : null,
    { label: "Date", value: formatMatchDay(fixture.kickoffAt) },
    { label: "Kick-off", value: formatKickoffTime(fixture.kickoffAt, fixture.kickoffTimeTbc) },
    { label: "Venue", value: fixture.venueName ?? "To be confirmed" },
    { label: "Home or away", value: VENUE_SIDE_LABELS[fixture.venueSide] },
    { label: "Status", value: MATCH_STATE_LABELS[matchState(fixture)] },
    fixture.ticketInfo ? { label: "Tickets and entry", value: fixture.ticketInfo } : null,
  ];
  return facts.filter((fact): fact is Fact => fact !== null);
}

/** Every confirmed detail of the match in one place. */
export function MatchFacts({ fixture }: { fixture: FixtureDetail }) {
  return (
    <section aria-labelledby="match-facts-heading" className="rounded-[4px] border border-navy-950/10 bg-white p-6 sm:p-8">
      <h2 id="match-facts-heading" className="font-display text-xl font-extrabold text-navy-950 uppercase">
        Match information
      </h2>
      <dl className="mt-6 divide-y divide-navy-950/8">
        {matchFacts(fixture).map((fact) => (
          <div key={fact.label} className="grid grid-cols-[8.5rem_minmax(0,1fr)] gap-4 py-3 text-sm">
            <dt className="font-display text-[0.68rem] font-semibold tracking-[0.12em] text-stone-600 uppercase">
              {fact.label}
            </dt>
            <dd className="text-navy-950">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
