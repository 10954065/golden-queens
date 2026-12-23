"use client";

import { useState } from "react";
import { ArrowUpRight, MapPin } from "lucide-react";
import type { MapLinks } from "@/lib/settings/schema";

/** Defined once, so React calls it when the frame appears rather than on every render. */
function focusFrame(frame: HTMLIFrameElement | null) {
  frame?.focus();
}

const externalLinkClass =
  "inline-flex min-h-11 items-center gap-1.5 font-display text-xs font-semibold tracking-[0.14em] text-navy-950 uppercase underline decoration-gold-500 underline-offset-4 hover:decoration-2";

/**
 * A map of the ground that loads nothing from OpenStreetMap until the visitor
 * asks for it. Without JavaScript the panel is a plain link to the same place
 * on OpenStreetMap; the links below it open OpenStreetMap or Google Maps.
 */
export function VenueMap({ links, venue }: { links: MapLinks; venue: string }) {
  const [isShown, setIsShown] = useState(false);

  return (
    <div>
      <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-navy-950 sm:aspect-[16/10]">
        {isShown ? (
          <iframe
            ref={focusFrame}
            src={links.embed}
            title={`Map showing ${venue}`}
            referrerPolicy="strict-origin-when-cross-origin"
            // The map needs its scripts and its own origin; it may open links in a new tab, never
            // navigate this page, submit forms or show dialogs.
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox"
            className="absolute inset-0 size-full border-0"
          />
        ) : (
          <a
            href={links.openStreetMap}
            onClick={(event) => {
              if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
              event.preventDefault();
              setIsShown(true);
            }}
            className="group surface-dark grain absolute inset-0 flex flex-col items-center justify-center gap-5 bg-navy-950 p-6 text-center text-ivory-50 focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-400"
          >
            <span
              aria-hidden
              className="absolute inset-0 bg-[linear-gradient(to_right,rgb(255_255_255/0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgb(255_255_255/0.05)_1px,transparent_1px)] bg-size-[2.5rem_2.5rem]"
            />
            <span className="relative flex size-16 items-center justify-center rounded-full bg-gold-400 text-navy-950 shadow-lg shadow-navy-950/40 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none">
              <MapPin aria-hidden className="size-7" strokeWidth={1.8} />
            </span>
            <span className="relative font-display text-sm font-bold tracking-[0.14em] uppercase">Show the map</span>
            <span className="relative max-w-xs text-sm text-navy-200">
              The map loads from OpenStreetMap when you choose to see it.
            </span>
          </a>
        )}
      </div>
      <ul className="mt-4 flex flex-wrap gap-x-6 gap-y-1">
        <li>
          <a href={links.openStreetMap} target="_blank" rel="noopener noreferrer" className={externalLinkClass}>
            Open in OpenStreetMap
            <ArrowUpRight aria-hidden className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
        <li>
          <a href={links.googleMaps} target="_blank" rel="noopener noreferrer" className={externalLinkClass}>
            Open in Google Maps
            <ArrowUpRight aria-hidden className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        </li>
      </ul>
    </div>
  );
}
