"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { APPROACH_MARGIN, nextRevealPhase, type RevealPhase, type RevealSignal } from "./reveal-utils";

type Watcher = (entry: IntersectionObserverEntry) => void;
type ObserverGroup = { observer: IntersectionObserver; watchers: Map<Element, Watcher> };

/** One observer per margin for the whole page, however many elements are watched. */
const observerGroups = new Map<string, ObserverGroup>();

function watchIntersection(element: Element, rootMargin: string, watcher: Watcher): () => void {
  let group = observerGroups.get(rootMargin);
  if (!group) {
    const watchers = new Map<Element, Watcher>();
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((entry) => watchers.get(entry.target)?.(entry)),
      { rootMargin },
    );
    group = { observer, watchers };
    observerGroups.set(rootMargin, group);
  }
  const { observer, watchers } = group;
  watchers.set(element, watcher);
  observer.observe(element);
  return () => {
    watchers.delete(element);
    observer.unobserve(element);
  };
}

/** Whether the visitor has scrolled yet; until then, nothing hides. */
let hasScrolledPage = false;
const firstScrollListeners = new Set<() => void>();

function handleFirstScroll() {
  hasScrolledPage = true;
  window.removeEventListener("scroll", handleFirstScroll);
  firstScrollListeners.forEach((listener) => listener());
  firstScrollListeners.clear();
}

function subscribeToFirstScroll(listener: () => void): () => void {
  if (hasScrolledPage) return () => {};
  if (firstScrollListeners.size === 0) window.addEventListener("scroll", handleFirstScroll, { passive: true });
  firstScrollListeners.add(listener);
  return () => {
    firstScrollListeners.delete(listener);
    if (firstScrollListeners.size === 0 && !hasScrolledPage) window.removeEventListener("scroll", handleFirstScroll);
  };
}

/**
 * The reveal phase of `element` (see `RevealPhase`): it stays in its final
 * state, so screenshots and prints capture it, until the visitor scrolls
 * towards it; then it hides just below the fold and fades in once
 * `revealMargin` brings it into view.
 */
export function useScrollReveal(element: Element | null, revealMargin: string): RevealPhase {
  const [phase, setPhase] = useState<RevealPhase>("shown");
  const hasScrolled = useSyncExternalStore(
    subscribeToFirstScroll,
    () => hasScrolledPage,
    () => false,
  );
  const isRevealed = phase === "revealed";

  useEffect(() => {
    if (!element || isRevealed || typeof IntersectionObserver === "undefined") return;
    const send = (signal: RevealSignal) => setPhase((current) => nextRevealPhase(current, signal));
    const stops = [
      watchIntersection(element, "0px", (entry) => {
        if (entry.isIntersecting) send("seen");
      }),
      watchIntersection(element, revealMargin, (entry) => {
        if (entry.isIntersecting) send("entered");
      }),
    ];
    if (hasScrolled) {
      stops.push(
        watchIntersection(element, APPROACH_MARGIN, (entry) => {
          if (!entry.isIntersecting) send("away");
          else if (entry.boundingClientRect.top >= window.innerHeight) send("approaching");
        }),
      );
    }
    return () => stops.forEach((stop) => stop());
  }, [element, isRevealed, hasScrolled, revealMargin]);

  return phase;
}
