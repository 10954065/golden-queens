"use client";

import { useEffect, useId, useMemo, useState } from "react";
import { Reveal } from "@/components/motion/reveal";
import { FilterPills, type FilterOption } from "@/components/ui/filter-pills";
import {
  ALL_GALLERIES,
  filterGalleries,
  galleryCategoryOptions,
  parseGalleryFilter,
  toGallerySearch,
  type GalleryFilter,
} from "@/features/media/gallery-filters";
import type { GalleryCard as GalleryCardData } from "@/features/media/repository";
import { GalleryCard } from "./gallery-card";

const MAX_STAGGER_STEPS = 5;

/**
 * The gallery grid with a category filter when galleries span more than one
 * category. The server-rendered HTML always lists every gallery; a filter
 * restored from the URL applies once the page is interactive.
 */
export function GalleryBrowser({ galleries }: { galleries: readonly GalleryCardData[] }) {
  const baseId = useId();
  const categories = useMemo(() => galleryCategoryOptions(galleries), [galleries]);
  const [filter, setFilter] = useState<GalleryFilter>(ALL_GALLERIES);

  // Restore a shared or reloaded filter from the address bar (an external system).
  useEffect(() => {
    const fromUrl = parseGalleryFilter(window.location.search, categories);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- one-off sync from the URL after hydration
    if (fromUrl !== ALL_GALLERIES) setFilter(fromUrl);
  }, [categories]);

  function update(next: GalleryFilter) {
    setFilter(next);
    window.history.replaceState(null, "", `${window.location.pathname}${toGallerySearch(next)}`);
  }

  const visible = filterGalleries(galleries, filter);
  const options: FilterOption<GalleryFilter>[] = [
    { value: ALL_GALLERIES, label: "All", count: galleries.length },
    ...categories,
  ];
  const noun = (count: number) => (count === 1 ? "gallery" : "galleries");
  const summary =
    filter === ALL_GALLERIES
      ? `${galleries.length} ${noun(galleries.length)}`
      : `Showing ${visible.length} of ${galleries.length} ${noun(galleries.length)}`;

  return (
    <div>
      {categories.length > 1 ? (
        <div className="flex flex-col gap-4 border-y border-navy-950/10 py-6 sm:flex-row sm:items-center sm:justify-between">
          <FilterPills legend="Filter by category" name={`${baseId}-category`} options={options} value={filter} onChange={update} />
          <p aria-live="polite" className="shrink-0 text-sm text-stone-600">
            {summary}
          </p>
        </div>
      ) : null}
      <ul className="mt-10 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((gallery, index) => (
          <Reveal as="li" key={gallery.id} y={16} delay={Math.min(index, MAX_STAGGER_STEPS) * 0.05}>
            <GalleryCard gallery={gallery} />
          </Reveal>
        ))}
      </ul>
    </div>
  );
}
