"use client";

import * as m from "motion/react-m";
import { useState, type ReactNode } from "react";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { REVEAL_MARGIN } from "./reveal-utils";
import { useScrollReveal } from "./use-scroll-reveal";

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
 * Fades and lifts content into view once, as the visitor scrolls to it.
 * Content is rendered in its final state and only hides just below the fold
 * once the visitor scrolls (see `useScrollReveal`), so screenshots, printing
 * and the page before JavaScript loads all show everything.
 */
export function Reveal({ children, className, delay = 0, y = 28, as = "div" }: RevealProps) {
  const Component = elements[as];
  const [element, setElement] = useState<Element | null>(null);
  const isWaiting = useScrollReveal(element, REVEAL_MARGIN) === "waiting";
  return (
    <Component
      ref={setElement}
      data-reveal=""
      className={className}
      initial={false}
      animate={isWaiting ? { opacity: 0, y } : { opacity: 1, y: 0 }}
      // Hiding is instant (it happens off screen); the fade in is the visible part.
      transition={isWaiting ? { duration: 0 } : { duration: 0.9, delay, ease: EASE_OUT_EXPO }}
    >
      {children}
    </Component>
  );
}
