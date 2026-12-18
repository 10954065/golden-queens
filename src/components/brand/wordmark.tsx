import { cn } from "cn";
import { Crest } from "./crest";

type WordmarkProps = {
  className?: string;
  crestSize?: number;
  /** Hide the "Sporting Club" line at small sizes. */
  compact?: boolean;
  priority?: boolean;
};

/** Crest + club name lockup used in the header and footer. */
export function Wordmark({ className, crestSize = 44, compact = false, priority = false }: WordmarkProps) {
  return (
    <span className={cn("inline-flex items-center gap-3", className)}>
      <Crest size={crestSize} decorative priority={priority} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.95rem] font-extrabold tracking-[0.08em] uppercase">Golden Queens</span>
        {compact ? null : (
          <span className="mt-1 font-display text-[0.62rem] font-medium tracking-[0.34em] text-current/65 uppercase">
            Sporting Club
          </span>
        )}
      </span>
    </span>
  );
}
