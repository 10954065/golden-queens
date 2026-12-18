"use client";

import * as m from "motion/react-m";
import { EASE_OUT_EXPO } from "@/lib/motion";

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
 */
export function TextReveal({ lines, className, delay = 0, stagger = 0.09, immediate = false }: TextRevealProps) {
  const trigger = immediate
    ? { animate: { y: "0%" } }
    : { whileInView: { y: "0%" }, viewport: { once: true, margin: "0px 0px -10% 0px" } };
  const normalised = lines.map((line) => (typeof line === "string" ? { text: line } : line));

  return (
    <span className={className}>
      <span className="sr-only">{normalised.map((line) => line.text).join(" ")}</span>
      <span aria-hidden="true" className="block">
        {normalised.map((line, index) => (
          <span key={`${index}-${line.text}`} className="block overflow-hidden pb-[0.06em]">
            <m.span
              data-reveal=""
              className={`block will-change-transform ${line.className ?? ""}`}
              initial={{ y: "105%" }}
              transition={{ duration: 1.05, delay: delay + index * stagger, ease: EASE_OUT_EXPO }}
              {...trigger}
            >
              {line.text}
            </m.span>
          </span>
        ))}
      </span>
    </span>
  );
}
