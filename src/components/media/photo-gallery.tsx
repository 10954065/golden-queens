"use client";

import { useRef, useState, type MouseEvent, type Ref } from "react";
import { flushSync } from "react-dom";
import Image from "next/image";
import { Expand, Plus } from "lucide-react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import type { GalleryPhoto } from "@/features/media/repository";
import { Lightbox } from "./lightbox";

/** A gallery photo, with an optional focal point (a CSS object-position) for cropped tiles. */
export type ViewablePhoto = GalleryPhoto & { focus?: string };

/** `masonry` keeps each photo's shape; `grid` crops to even 4:5 tiles, so rows added later never reflow. */
type GalleryLayout = "masonry" | "grid";

const SIZES: Record<GalleryLayout, string> = {
  masonry: "(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw",
  grid: "(min-width: 1024px) 23vw, (min-width: 640px) 31vw, 48vw",
};

const LIST_CLASS: Record<GalleryLayout, string> = {
  masonry: "columns-1 gap-4 sm:columns-2 lg:columns-3",
  grid: "grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4",
};

const IMAGE_MOTION =
  "transition-transform duration-700 ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100";

/** Ordinary clicks open the viewer; modified clicks (new tab, new window) keep their usual meaning. */
function opensViewer(event: MouseEvent): boolean {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
}

function TileImage({ photo, layout }: { photo: ViewablePhoto; layout: GalleryLayout }) {
  const { image } = photo;
  const blur = image.blurDataUrl ? { placeholder: "blur" as const, blurDataURL: image.blurDataUrl } : {};
  if (layout === "masonry" && image.width && image.height) {
    return (
      <Image
        src={image.url}
        alt={image.alt}
        width={image.width}
        height={image.height}
        sizes={SIZES.masonry}
        className={`h-auto w-full ${IMAGE_MOTION}`}
        {...blur}
      />
    );
  }
  return (
    <span className={`relative block ${layout === "grid" ? "aspect-[4/5]" : "aspect-[4/3]"}`}>
      <Image
        src={image.url}
        alt={image.alt}
        fill
        sizes={SIZES[layout]}
        className={`object-cover ${IMAGE_MOTION}`}
        style={photo.focus ? { objectPosition: photo.focus } : undefined}
        {...blur}
      />
    </span>
  );
}

function PhotoTile({
  photo,
  layout,
  onOpen,
  ref,
}: {
  photo: ViewablePhoto;
  layout: GalleryLayout;
  onOpen: () => void;
  ref?: Ref<HTMLAnchorElement>;
}) {
  return (
    <a
      ref={ref}
      href={photo.image.url}
      onClick={(event) => {
        if (!opensViewer(event)) return;
        event.preventDefault();
        onOpen();
      }}
      className="group relative block overflow-hidden rounded-[4px] bg-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
    >
      <TileImage photo={photo} layout={layout} />
      <span
        aria-hidden
        className="absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full bg-navy-950/70 text-ivory-50 opacity-0 backdrop-blur-sm transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
      >
        <Expand className="size-4" />
      </span>
      <span className="sr-only">, view larger</span>
    </a>
  );
}

/**
 * A grid of photographs (lazy-loaded below the fold). Each photo links to the
 * full image, and opens the full-screen viewer when JavaScript is available.
 * With `pageSize`, the first page shows and a button adds the next; focus moves
 * to the first photo added, so keyboard users carry on from where they were.
 */
export function PhotoGallery({
  photos,
  galleryTitle,
  layout = "masonry",
  pageSize,
}: {
  photos: readonly ViewablePhoto[];
  galleryTitle: string;
  layout?: GalleryLayout;
  /** How many photos to show at first, and how many each "show more" adds. Every photo shows when left out. */
  pageSize?: number;
}) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const [pages, setPages] = useState(1);
  // The viewer opens from state, not from a Radix trigger, so it hands focus
  // back itself: to the tile of the last photo viewed.
  const tiles = useRef<Array<HTMLAnchorElement | null>>([]);
  const lastViewed = useRef(0);

  const step = pageSize ?? photos.length;
  const visible = photos.slice(0, step * pages);
  const remaining = photos.length - visible.length;

  function show(index: number) {
    lastViewed.current = index;
    setOpenIndex(index);
  }

  function showMore() {
    const firstAdded = visible.length;
    flushSync(() => setPages((count) => count + 1));
    tiles.current[firstAdded]?.focus();
  }

  return (
    <>
      <ul className={LIST_CLASS[layout]}>
        {visible.map((photo, index) => (
          <li
            key={photo.id}
            className={cn(
              layout === "masonry" && "mb-4 break-inside-avoid",
              index >= step && "motion-safe:animate-in motion-safe:duration-500 motion-safe:fade-in-0",
            )}
          >
            <PhotoTile
              photo={photo}
              layout={layout}
              onOpen={() => show(index)}
              ref={(tile) => {
                tiles.current[index] = tile;
              }}
            />
          </li>
        ))}
      </ul>
      {remaining > 0 ? (
        <div className="mt-10 flex flex-col items-center gap-4 text-center">
          <p className="text-sm text-stone-600">
            Showing {visible.length} of {photos.length} photos
          </p>
          <Button type="button" variant="outline" size="lg" onClick={showMore}>
            <Plus aria-hidden />
            Show {Math.min(step, remaining)} more
          </Button>
        </div>
      ) : null}
      <Lightbox
        photos={visible}
        index={openIndex}
        galleryTitle={galleryTitle}
        onIndexChange={show}
        onClose={() => setOpenIndex(null)}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          tiles.current[lastViewed.current]?.focus();
        }}
      />
    </>
  );
}
