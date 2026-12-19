import { cn } from "cn";
import {
  MATCH_STATE_LABELS,
  OUTCOME_LABELS,
  type MatchOutcome,
  type MatchState,
} from "@/features/fixtures/presentation";

const pill =
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.14em] whitespace-nowrap uppercase";

type Surface = "light" | "dark";

const STATE_STYLES: Record<Exclude<MatchState, "upcoming" | "result">, Record<Surface, string>> = {
  live: { light: "bg-crimson-600 text-white", dark: "bg-crimson-500 text-white" },
  postponed: { light: "border border-gold-600 text-gold-800", dark: "border border-gold-400/70 text-gold-200" },
  cancelled: { light: "border border-stone-400 text-stone-600", dark: "border border-white/30 text-navy-100" },
  awaiting_result: { light: "border border-navy-950/25 text-navy-800", dark: "border border-white/25 text-navy-100" },
};

/**
 * Live, postponed, cancelled or awaiting a result. Upcoming matches and
 * results need no badge: their time or score already says it.
 */
export function MatchStateBadge({
  state,
  surface = "light",
  className,
}: {
  state: MatchState;
  surface?: Surface;
  className?: string;
}) {
  if (state === "upcoming" || state === "result") return null;
  return (
    <span className={cn(pill, STATE_STYLES[state][surface], className)}>
      {state === "live" ? <span aria-hidden className="size-1.5 animate-pulse rounded-full bg-white" /> : null}
      {MATCH_STATE_LABELS[state]}
    </span>
  );
}

const OUTCOME_STYLES: Record<MatchOutcome, string> = {
  win: "bg-gold-400 text-navy-950",
  draw: "bg-navy-200 text-navy-950",
  loss: "bg-crimson-600 text-white",
};

/** Golden Queens' result as a letter (W, D, L), with the full word for assistive technology. */
export function OutcomeBadge({ outcome, className }: { outcome: MatchOutcome; className?: string }) {
  const label = OUTCOME_LABELS[outcome];
  return (
    <span
      title={label}
      className={cn(
        "inline-flex size-6 shrink-0 items-center justify-center rounded-[3px] font-display text-[0.7rem] font-extrabold",
        OUTCOME_STYLES[outcome],
        className,
      )}
    >
      <span aria-hidden>{label[0]}</span>
      <span className="sr-only">{label}</span>
    </span>
  );
}
