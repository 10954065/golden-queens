"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "cn";

const SCROLLED_AT = 24;
const HIDE_AFTER = 360;

/**
 * Fixed header chrome. Transparent over the cinematic hero, solid midnight once
 * the page scrolls, and tucked away while reading downwards (revealed again on
 * any upward scroll or keyboard focus).
 */
export function HeaderShell({ children }: { children: ReactNode }) {
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const lastY = useRef(0);
  const ticking = useRef(false);

  useEffect(() => {
    const update = () => {
      const y = window.scrollY;
      setScrolled(y > SCROLLED_AT);
      setHidden(y > HIDE_AFTER && y > lastY.current + 4);
      if (y < lastY.current - 4 || y <= HIDE_AFTER) setHidden(false);
      lastY.current = y;
      ticking.current = false;
    };
    const onScroll = () => {
      if (ticking.current) return;
      ticking.current = true;
      window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      data-scrolled={scrolled || undefined}
      onFocusCapture={() => setHidden(false)}
      className={cn(
        "surface-dark fixed inset-x-0 top-0 z-50 h-[var(--header-h)] bg-transparent text-ivory-50",
        "transition-[transform,background-color,border-color,backdrop-filter] duration-500 ease-out-expo",
        "border-b border-transparent",
        "before:pointer-events-none before:absolute before:inset-x-0 before:top-0 before:h-32 before:bg-gradient-to-b before:from-navy-950/70 before:to-transparent before:transition-opacity before:duration-500",
        "data-[scrolled]:border-white/10 data-[scrolled]:bg-navy-950/88 data-[scrolled]:backdrop-blur-xl data-[scrolled]:before:opacity-0",
        hidden && "-translate-y-full",
      )}
    >
      {children}
    </header>
  );
}
