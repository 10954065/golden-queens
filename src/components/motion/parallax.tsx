"use client";

import { useScroll, useTransform } from "motion/react";
import * as m from "motion/react-m";
import { useRef, type ReactNode } from "react";

type ParallaxProps = {
  children: ReactNode;
  className?: string;
  /** Total travel as a percentage of the element height. */
  strength?: number;
};

/**
 * Gentle scroll-linked parallax for images. The child is over-scaled slightly
 * so the movement never reveals an edge. Disabled for reduced-motion users.
 *
 * Reduced motion is handled in CSS (an !important `transform: none` beats the
 * inline transform) rather than with `useReducedMotion`, whose value differs
 * between the server and the first client render and caused a hydration mismatch.
 */
export function Parallax({ children, className, strength = 12 }: ParallaxProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [`-${strength / 2}%`, `${strength / 2}%`]);

  return (
    <div ref={ref} className={`relative overflow-hidden ${className ?? ""}`}>
      <m.div
        className="absolute inset-[-8%] will-change-transform motion-reduce:transform-none! motion-reduce:will-change-auto"
        style={{ y }}
      >
        {children}
      </m.div>
    </div>
  );
}
