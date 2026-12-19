import Image from "next/image";
import { cn } from "cn";
import { Crest } from "@/components/brand/crest";
import type { PublicImage } from "@/features/media/public-image";
import { initials } from "@/lib/text";

const SIZES = { sm: 32, md: 48, lg: 88 } as const;

const INITIALS_TEXT = { sm: "text-[0.65rem]", md: "text-sm", lg: "text-2xl" } as const;

type TeamCrestProps = {
  isClub: boolean;
  name: string;
  /** The opponent's crest, only ever an image with confirmed usage consent. */
  crest?: PublicImage | null;
  size?: keyof typeof SIZES;
  surface?: "light" | "dark";
  className?: string;
};

/**
 * Team mark beside a visible team name, so it is decorative. Opponents
 * without a consented crest get their initials instead.
 */
export function TeamCrest({ isClub, name, crest, size = "md", surface = "light", className }: TeamCrestProps) {
  const px = SIZES[size];
  if (isClub) return <Crest size={px} decorative className={className} />;
  if (crest) {
    return (
      <Image
        src={crest.url}
        alt=""
        aria-hidden
        width={px}
        height={px}
        sizes={`${px}px`}
        className={cn("shrink-0 object-contain", className)}
        style={{ width: px, height: px }}
      />
    );
  }
  return (
    <span
      aria-hidden
      style={{ width: px, height: px }}
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full border font-display font-bold",
        INITIALS_TEXT[size],
        surface === "dark" ? "border-white/20 bg-white/5 text-navy-100" : "border-navy-950/15 bg-ivory-100 text-navy-800",
        className,
      )}
    >
      {initials(name)}
    </span>
  );
}
