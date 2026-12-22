"use client";

import { useRef, useState, type MouseEvent, type Ref } from "react";
import Image from "next/image";
import { Expand } from "lucide-react";
import type { GalleryPhoto } from "@/features/media/repository";
import { Lightbox } from "./lightbox";

/** Ordinary clicks open the viewer; modified clicks (new tab, new window) keep their usual meaning. */
function opensViewer(event: MouseEvent): boolean {
  return !(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0);
}

function PhotoTile({ photo, onOpen, ref }: { photo: GalleryPhoto; onOpen: () => void; ref?: Ref<HTMLAnchorElement> }) {
  const { image } = photo;
  const sizes = "(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw";
  const imageClass =
    "transition-transform duration-700 ease-out-expo group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100";
  return (
    <a
      ref={ref}
      href={image.url}
      onClick={(event) => {
        if (!opensViewer(event)) return;
        event.preventDefault();
        onOpen();
      }}
      className="group relative block overflow-hidden rounded-[4px] bg-navy-950 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-500"
    >
      {image.width && image.height ? (
        <Image
          src={image.url}
          alt={image.alt}
          width={image.width}
          height={image.height}
          sizes={sizes}
          placeholder={image.blurDataUrl ? "blur" : "empty"}
          blurDataURL={image.blurDataUrl ?? undefined}
          className={`h-auto w-full ${imageClass}`}
        />
      ) : (
        <span className="relative block aspect-[4/3]">
          <Image src={image.url} alt={image.alt} fill sizes={sizes} className={`object-cover ${imageClass}`} />
        </span>
      )}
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
 * Masonry grid of a gallery's photographs (lazy-loaded below the fold). Each
 * photo links to the full image, and opens the full-screen viewer when
 * JavaScript is available.
 */
export function PhotoGallery({ photos, galleryTitle }: { photos: readonly GalleryPhoto[]; galleryTitle: string }) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  // The viewer opens from state, not from a Radix trigger, so it hands focus
  // back itself: to the tile of the last photo viewed.
  const tiles = useRef<Array<HTMLAnchorElement | null>>([]);
  const lastViewed = useRef(0);

  function show(index: number) {
    lastViewed.current = index;
    setOpenIndex(index);
  }

  return (
    <>
      <ul className="columns-1 gap-4 sm:columns-2 lg:columns-3">
        {photos.map((photo, index) => (
          <li key={photo.id} className="mb-4 break-inside-avoid">
            <PhotoTile
              photo={photo}
              onOpen={() => show(index)}
              ref={(tile) => {
                tiles.current[index] = tile;
              }}
            />
          </li>
        ))}
      </ul>
      <Lightbox
        photos={photos}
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
