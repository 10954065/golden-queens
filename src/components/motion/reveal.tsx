"use client";

import * as m from "motion/react-m";
import type { ReactNode } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  /** Vertical travel in pixels. */
  y?: number;
  as?: "div" | "li" | "section" | "article" | "span" | "figure";
};

const elements = {
  div: m.div,
  li: m.li,
  section: m.section,
  article: m.article,
  span: m.span,
  figure: m.figure,
} as const;

/**
 * Fades and lifts content into view once, as it enters the viewport.
 * Content stays fully visible when JavaScript is unavailable (see the
 * `[data-reveal]` noscript rule in the root layout).
 */
export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: RevealProps) {
  const Component = elements[as];
  return (
    <Component
      data-reveal=""
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "0px 0px -12% 0px" }}
      transition={{ duration: 0.9, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </Component>
  );
}
