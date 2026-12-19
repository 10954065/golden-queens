import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { SquadPlayerCard } from "@/components/squad/player-card";
import { SquadComingSoon } from "@/components/squad/squad-coming-soon";
import { getSpotlightPlayers } from "@/features/players/queries";

/** Real, consented player profiles only — never stand-in names or numbers. */
export async function SquadSpotlight() {
  const players = await getSpotlightPlayers(4);
  const viewAll = players.length ? (
    <Link
      href="/team"
      className="group inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
    >
      <span className="link-underline">View the full squad</span>
      <ArrowRight aria-hidden className="size-4 text-gold-700 transition-transform group-hover:translate-x-1" />
    </Link>
  ) : undefined;

  return (
    <section aria-labelledby="squad-heading" className="bg-ivory-100 py-section">
      <div className="container-site">
        <SectionHeading id="squad-heading" eyebrow="Squad spotlight" title="Meet the Queens" action={viewAll} />
        {players.length ? (
          <ul className="mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {players.map((player, index) => (
              <Reveal as="li" key={player.id} delay={index * 0.06}>
                <SquadPlayerCard player={player} />
              </Reveal>
            ))}
          </ul>
        ) : (
          <SquadComingSoon className="mt-14" />
        )}
      </div>
    </section>
  );
}
