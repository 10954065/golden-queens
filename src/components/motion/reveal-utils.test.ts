import { describe, expect, it } from "vitest";
import { nextRevealPhase, type RevealPhase, type RevealSignal } from "./reveal-utils";

function run(signals: readonly RevealSignal[], start: RevealPhase = "shown"): RevealPhase {
  return signals.reduce(nextRevealPhase, start);
}

describe("nextRevealPhase", () => {
  it("keeps content in its final state until the visitor scrolls towards it", () => {
    expect(run([])).toBe("shown");
    expect(run(["away"])).toBe("shown");
  });

  it("leaves content alone once it has been seen in its final state", () => {
    expect(run(["seen"])).toBe("revealed");
    expect(run(["seen", "approaching"])).toBe("revealed");
  });

  it("hides content just below the fold, then fades it in as it arrives", () => {
    expect(run(["approaching"])).toBe("waiting");
    // Its top edge on screen is not enough: it waits until it is properly in view.
    expect(run(["approaching", "seen"])).toBe("waiting");
    expect(run(["approaching", "seen", "entered"])).toBe("revealed");
  });

  it("shows waiting content again when the visitor scrolls back away from it", () => {
    expect(run(["approaching", "away"])).toBe("shown");
  });

  it("never hides content that has been revealed", () => {
    expect(run(["entered", "approaching", "away"])).toBe("revealed");
  });
});
