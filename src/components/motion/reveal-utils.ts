/**
 * When scroll-revealed content is visible. Content starts in its final state,
 * so anything that captures the whole page without scrolling through it (a
 * full-page screenshot, printing, saving as PDF, a link preview) sees all of
 * it. Only once the visitor scrolls does content just below the fold hide,
 * so that it can fade in as it arrives.
 *
 * - `shown`: in its final state, not yet seen.
 * - `waiting`: hidden just below the fold, ready to fade in.
 * - `revealed`: has been seen; stays in its final state.
 */
export type RevealPhase = "shown" | "waiting" | "revealed";

/**
 * - `seen`: some of it is on screen.
 * - `entered`: it is far enough into view to fade in.
 * - `approaching`: the visitor is scrolling and it is just below the fold.
 * - `away`: it is no longer just below the fold.
 */
export type RevealSignal = "seen" | "entered" | "approaching" | "away";

/** How far into view content comes before it fades in. */
export const REVEAL_MARGIN = "0px 0px -12% 0px";
/** How far below the fold content hides, ready to fade in. */
export const APPROACH_MARGIN = "0px 0px 25% 0px";

export function nextRevealPhase(current: RevealPhase, signal: RevealSignal): RevealPhase {
  if (current === "revealed") return current;
  switch (signal) {
    case "entered":
      return "revealed";
    case "seen":
      // Content seen in its final state is left there: hiding it now would make it flicker.
      return current === "shown" ? "revealed" : current;
    case "approaching":
      return "waiting";
    case "away":
      return "shown";
  }
}
