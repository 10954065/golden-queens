import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { cn } from "cn";
import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { Button } from "@/components/ui/button";

/**
 * Shown while no player profile is published. Explains why (consent comes
 * first) instead of filling the space with stand-in players.
 */
export function SquadComingSoon({
  className,
  headingLevel: Heading = "h3",
}: {
  className?: string;
  /** h2 when the panel is the page's main section, h3 inside a titled section. */
  headingLevel?: "h2" | "h3";
}) {
  return (
    <Reveal
      className={cn("grid overflow-hidden rounded-[4px] bg-navy-950 text-ivory-50 surface-dark lg:grid-cols-2", className)}
    >
      <div className="relative min-h-72 lg:min-h-[28rem]">
        <ClubPhoto slug="squad-lineup-close" sizes="(min-width: 1024px) 45vw, 100vw" />
        <div className="absolute inset-0 bg-linear-to-t from-navy-950/70 to-transparent lg:bg-linear-to-r lg:from-transparent lg:to-navy-950/40" />
      </div>
      <div className="flex flex-col justify-center gap-6 p-8 sm:p-12">
        <ShieldCheck aria-hidden className="size-9 text-gold-300" strokeWidth={1.5} />
        <Heading className="font-display text-display-sm font-extrabold uppercase">Squad profiles are on their way</Heading>
        <p className="leading-relaxed text-navy-100">
          Player profiles are published only with the recorded consent of each player — or of a parent or guardian
          for younger players. They will appear here as the squad is introduced.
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
