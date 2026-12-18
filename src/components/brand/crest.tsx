import Image from "next/image";
import { cn } from "cn";

type CrestProps = {
  size?: number;
  className?: string;
  priority?: boolean;
  /** Decorative crests (next to a visible club name) should be hidden from assistive tech. */
  decorative?: boolean;
};

/** The official Golden Queens SC crest (processed from the club's artwork). */
export function Crest({ size = 48, className, priority = false, decorative = false }: CrestProps) {
  return (
    <Image
      src="/brand/crest.png"
      width={size}
      height={size}
      alt={decorative ? "" : "Golden Queens Sporting Club crest"}
      aria-hidden={decorative || undefined}
      priority={priority}
      sizes={`${size}px`}
      className={cn("shrink-0 select-none", className)}
      draggable={false}
    />
  );
}
