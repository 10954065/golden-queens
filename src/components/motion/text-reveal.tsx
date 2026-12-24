"use client";

import type { Variants } from "motion/react";
import * as m from "motion/react-m";
import { useState } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { useScrollReveal } from "./use-scroll-reveal";

/** How far into view a headline comes before its lines rise. */
const TEXT_REVEAL_MARGIN = "0px 0px -10% 0px";

export type RevealLine = string | { text: string; className?: string };

type TextRevealProps = {
  /** Each entry renders as its own masked line (optionally with its own classes). */
  lines: readonly RevealLine[];
  className?: string;
  delay?: number;
  stagger?: number;
  /** Animate on mount (hero) instead of when scrolled into view. */
  immediate?: boolean;
};

/**
 * Editorial line-by-line headline reveal: each line rises from behind a mask.
 * Screen readers get the plain sentence; the animated copy is aria-hidden.
 *
 * A headline revealed on scroll is rendered in its final state and only hides
 * just below the fold once the visitor scrolls (see `useScrollReveal`), so
 * screenshots and printing capture it. The observer sits on the unclipped
 * wrapper, never on the lines: a hidden line is pushed below its
 * overflow-hidden mask, so an observer on the line itself sees it as clipped
 * and may never fire, leaving it invisible.
 */
export function TextReveal({ lines, className, delay = 0, stagger = 0.09, immediate = false }: TextRevealProps) {
  const [wrapper, setWrapper] = useState<Element | null>(null);
  // A hero headline rises on load instead, so it is not watched.
  const isWaiting = useScrollReveal(immediate ? null : wrapper, TEXT_REVEAL_MARGIN) === "waiting";
  const lineVariants: Variants = {
    // Hiding is instant (it happens off screen); the rise is the visible part.
    hidden: { y: "105%", transition: { duration: 0 } },
    visible: (index: number) => ({
      y: "0%",
      transition: { duration: 1.05, delay: delay + index * stagger, ease: EASE_OUT_EXPO },
    }),
  };
  const normalised = lines.map((line) => (typeof line === "string" ? { text: line } : line));

  return (
    <span className={className}>
      <span className="sr-only">{normalised.map((line) => line.text).join(" ")}</span>
      <m.span
        ref={setWrapper}
        aria-hidden="true"
        className="block"
        initial={immediate ? "hidden" : false}
        animate={isWaiting ? "hidden" : "visible"}
      >
        {normalised.map((line, index) => (
          <span key={`${index}-${line.text}`} className="block overflow-hidden pb-[0.06em]">
            <m.span
              data-reveal=""
              className={`block will-change-transform ${line.className ?? ""}`}
              custom={index}
              variants={lineVariants}
            >
              {line.text}
            </m.span>
          </span>
        ))}
      </m.span>
    </span>
  );
}
