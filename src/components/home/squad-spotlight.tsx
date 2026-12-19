import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ShieldCheck } from "lucide-react";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { Button } from "@/components/ui/button";
import { POSITION_LABELS } from "@/features/players/labels";
import { getSpotlightPlayers } from "@/features/players/queries";
import type { PlayerCard } from "@/features/players/repository";

function PlayerSpotlightCard({ player }: { player: PlayerCard }) {
  return (
    <Link
      href={`/team/${player.slug}`}
      className="group relative block overflow-hidden rounded-[4px] bg-navy-950 text-ivory-50 outline-offset-4"
    >
      <div className="relative aspect-[3/4]">
        {player.photo ? (
          <Image
            src={player.photo.url}
            alt={player.photo.alt}
            fill
            sizes="(min-width: 1024px) 22vw, (min-width: 640px) 45vw, 90vw"
            placeholder={player.photo.blurDataUrl ? "blur" : "empty"}
            blurDataURL={player.photo.blurDataUrl ?? undefined}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-b from-navy-800 to-navy-950">
            <CrownMark className="w-24 text-white/10" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/20 to-transparent" />
        {player.shirtNumber != null ? (
          <span
            aria-hidden
            className="absolute top-3 right-4 font-athletic text-6xl font-extrabold text-transparent [-webkit-text-stroke:1.5px_rgb(255_216_90/0.85)]"
          >
            {player.shirtNumber}
          </span>
        ) : null}
      </div>
      <div className="absolute inset-x-0 bottom-0 p-5">
        {player.isDemo ? <DemoBadge className="mb-3" /> : null}
        <p className="font-display text-xs font-semibold tracking-[0.16em] text-gold-300 uppercase">
          {player.positionDetail ?? POSITION_LABELS[player.position]}
        </p>
        <h3 className="mt-1.5 font-display text-xl font-extrabold tracking-tight uppercase">
          {player.displayName}
          {player.shirtNumber != null ? <span className="sr-only">, number {player.shirtNumber}</span> : null}
        </h3>
      </div>
    </Link>
  );
}

function SquadComingSoon() {
  return (
    <Reveal className="mt-14 grid overflow-hidden rounded-[4px] bg-navy-950 text-ivory-50 surface-dark lg:grid-cols-2">
      <div className="relative min-h-72 lg:min-h-[28rem]">
        <ClubPhoto slug="squad-lineup-close" sizes="(min-width: 1024px) 45vw, 100vw" />
        <div className="absolute inset-0 bg-linear-to-t from-navy-950/70 to-transparent lg:bg-linear-to-r lg:from-transparent lg:to-navy-950/40" />
      </div>
      <div className="flex flex-col justify-center gap-6 p-8 sm:p-12">
        <ShieldCheck aria-hidden className="size-9 text-gold-300" strokeWidth={1.5} />
        <h3 className="font-display text-display-sm font-extrabold uppercase">Squad profiles are on their way</h3>
        <p className="leading-relaxed text-navy-100">
          Player profiles are published only with the recorded consent of each player — or of a parent or
          guardian for younger players. They will appear here as the squad is introduced.
        </p>
        <div className="flex flex-wrap gap-3">
          <Button asChild variant="gold" size="lg">
            <Link href="/join">Join the Queens</Link>
          </Button>
          <Button asChild variant="outline-light" size="lg">
            <Link href="/team/staff">Technical team</Link>
          </Button>
        </div>
      </div>
    </Reveal>
  );
}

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
          <ul className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {players.map((player, index) => (
              <Reveal as="li" key={player.id} delay={index * 0.06}>
                <PlayerSpotlightCard player={player} />
              </Reveal>
            ))}
          </ul>
        ) : (
          <SquadComingSoon />
        )}
      </div>
    </section>
  );
}
