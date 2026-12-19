import Link from "next/link";
import type { MatchdaySquad as Squad, SquadMember } from "@/features/fixtures/match-detail";
import { MATCHDAY_ROLE_LABELS } from "@/features/fixtures/presentation";
import { POSITION_LABELS } from "@/features/players/labels";

function SquadList({ id, title, members }: { id: string; title: string; members: readonly SquadMember[] }) {
  return (
    <div>
      <h3 id={id} className="font-display text-xs font-semibold tracking-[0.14em] text-stone-600 uppercase">
        {title}
      </h3>
      <ul aria-labelledby={id} className="mt-3 divide-y divide-navy-950/8 rounded-[4px] border border-navy-950/10 bg-white">
        {members.map((member) => (
          <li key={member.slug} className="flex items-center gap-4 px-4 py-3">
            <span className="w-7 shrink-0 text-right font-display text-lg font-extrabold text-gold-700 tabular">
              {member.shirtNumber ?? <span aria-hidden className="text-stone-300">·</span>}
            </span>
            <span className="min-w-0 flex-1">
              <Link href={`/team/${member.slug}`} className="link-underline font-semibold text-navy-950">
                {member.name}
              </Link>
              {member.isCaptain ? (
                <abbr title="Captain" className="ml-2 font-display text-xs font-bold text-gold-700 no-underline">
                  (C)
                </abbr>
              ) : null}
            </span>
            <span className="text-xs text-stone-600">{POSITION_LABELS[member.position]}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Starters and substitutes. Players appear only while their profiles are
 * public; when some are left out, a note says so without saying who.
 */
export function MatchdaySquad({ squad }: { squad: Squad }) {
  if (squad.starters.length === 0 && squad.substitutes.length === 0) return null;
  return (
    <section aria-labelledby="matchday-squad-heading">
      <h2 id="matchday-squad-heading" className="font-display text-display-sm font-extrabold text-navy-950 uppercase">
        Matchday squad
      </h2>
      <div className="mt-8 grid gap-8 md:grid-cols-2">
        {squad.starters.length ? (
          <SquadList id="squad-starters" title={MATCHDAY_ROLE_LABELS.starter} members={squad.starters} />
        ) : null}
        {squad.substitutes.length ? (
          <SquadList id="squad-substitutes" title={MATCHDAY_ROLE_LABELS.substitute} members={squad.substitutes} />
        ) : null}
      </div>
      {squad.hasUnlisted ? (
        <p className="mt-4 text-sm text-stone-600">Only players with published profiles are listed.</p>
      ) : null}
    </section>
  );
}
