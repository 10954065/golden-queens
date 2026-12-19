import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { POSITION_LABELS } from "@/features/players/labels";
import type { PlayerCard } from "@/features/players/repository";
import { initials } from "@/lib/text";

type SquadPlayerCardProps = {
  player: PlayerCard;
  /** `sizes` for the photo; the default suits the two- to four-column squad grid. */
  sizes?: string;
};

/**
 * Portrait card linking to a player's profile. Without a consented photo it
 * shows the player's initials on the club's navy, never a stand-in image.
 */
export function SquadPlayerCard({
  player,
  sizes = "(min-width: 1024px) 22vw, 45vw",
}: SquadPlayerCardProps) {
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
            sizes={sizes}
            placeholder={player.photo.blurDataUrl ? "blur" : "empty"}
            blurDataURL={player.photo.blurDataUrl ?? undefined}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105"
          />
        ) : (
          <div aria-hidden className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-linear-to-b from-navy-800 to-navy-950 sm:gap-4">
            <CrownMark className="w-10 text-gold-400/25 sm:w-14" />
            <span className="font-athletic text-5xl leading-none font-extrabold text-white/12 sm:text-7xl">
              {initials(player.displayName)}
            </span>
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-navy-950 via-navy-950/20 to-transparent" />
        {player.shirtNumber != null ? (
          <span
            aria-hidden
            className="absolute top-2 right-3 font-athletic text-4xl font-extrabold sm:top-3 sm:right-4 sm:text-6xl text-transparent [-webkit-text-stroke:1.5px_rgb(255_216_90/0.85)]"
          >
            {player.shirtNumber}
          </span>
        ) : null}
        <ArrowUpRight
          aria-hidden
          className="absolute top-3 left-3 size-5 sm:top-4 sm:left-4 -translate-x-1 translate-y-1 text-gold-300 opacity-0 transition duration-300 ease-out-quart group-hover:translate-0 group-hover:opacity-100 group-focus-visible:translate-0 group-focus-visible:opacity-100"
        />
      </div>
      <div className="absolute inset-x-0 bottom-0 p-3.5 sm:p-5">
        {player.isDemo ? <DemoBadge compact className="mb-2 sm:mb-3" /> : null}
        <p className="font-display text-[0.625rem] font-semibold tracking-[0.14em] text-gold-300 uppercase sm:text-xs sm:tracking-[0.16em]">
          {player.positionDetail ?? POSITION_LABELS[player.position]}
        </p>
        <h3 className="mt-1 font-display text-base leading-tight font-extrabold tracking-tight break-words uppercase sm:mt-1.5 sm:text-xl">
          {player.displayName}
          {player.shirtNumber != null ? <span className="sr-only">, number {player.shirtNumber}</span> : null}
        </h3>
      </div>
    </Link>
  );
}
