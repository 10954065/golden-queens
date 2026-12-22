"use client";

import { useId, useRef, type KeyboardEvent, type PointerEvent } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Dialog } from "radix-ui";
import type { GalleryPhoto } from "@/features/media/repository";

/** Horizontal travel, in pixels, that counts as a swipe to the next or previous photo. */
const SWIPE_THRESHOLD = 50;

const controlClass =
  "flex size-11 items-center justify-center rounded-full border border-white/15 bg-navy-950/60 text-ivory-50 backdrop-blur-sm transition-colors hover:border-gold-400 hover:text-gold-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold-400 disabled:pointer-events-none disabled:opacity-30";

/**
 * Full-screen photo viewer. Arrow keys, the on-screen buttons and swipes move
 * between photos; Escape, the close button or a tap on the backdrop closes it,
 * and the caller decides where focus returns (see `onCloseAutoFocus`).
 */
export function Lightbox({
  photos,
  index,
  galleryTitle,
  onIndexChange,
  onClose,
  onCloseAutoFocus,
}: {
  photos: readonly GalleryPhoto[];
  index: number | null;
  galleryTitle: string;
  onIndexChange: (index: number) => void;
  onClose: () => void;
  /** Where focus goes on close. Radix would return it to a Dialog.Trigger, and this viewer has none. */
  onCloseAutoFocus: (event: Event) => void;
}) {
  const captionId = useId();
  const pointerStart = useRef<number | null>(null);
  const photo = index === null ? undefined : photos[index];
  const total = photos.length;
  const hasPrevious = index !== null && index > 0;
  const hasNext = index !== null && index < total - 1;

  function go(step: -1 | 1) {
    if (index === null) return;
    const next = index + step;
    if (next >= 0 && next < total) onIndexChange(next);
  }

  function handleKeyDown(event: KeyboardEvent) {
    if (event.key === "ArrowLeft") go(-1);
    else if (event.key === "ArrowRight") go(1);
    else if (event.key === "Home") onIndexChange(0);
    else if (event.key === "End") onIndexChange(total - 1);
    else return;
    event.preventDefault();
  }

  function handlePointerDown(event: PointerEvent) {
    pointerStart.current = event.clientX;
  }

  function handlePointerUp(event: PointerEvent) {
    const start = pointerStart.current;
    pointerStart.current = null;
    if (start === null) return;
    const travel = event.clientX - start;
    if (Math.abs(travel) >= SWIPE_THRESHOLD) go(travel < 0 ? 1 : -1);
  }

  const hasCaption = Boolean(photo?.caption || photo?.credit);

  return (
    <Dialog.Root open={photo !== undefined} onOpenChange={(open) => (open ? undefined : onClose())}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-navy-950/95 backdrop-blur-sm motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0 motion-safe:data-[state=closed]:animate-out motion-safe:data-[state=closed]:fade-out-0" />
        <Dialog.Content
          aria-describedby={hasCaption ? captionId : undefined}
          onKeyDown={handleKeyDown}
          onCloseAutoFocus={onCloseAutoFocus}
          className="surface-dark fixed inset-0 z-50 flex flex-col text-ivory-50 outline-none motion-safe:data-[state=open]:animate-in motion-safe:data-[state=open]:fade-in-0"
        >
          <Dialog.Title className="sr-only">
            {galleryTitle}: photo {(index ?? 0) + 1} of {total}
          </Dialog.Title>

          <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6">
            <p aria-live="polite" className="font-display text-xs font-semibold tracking-[0.16em] text-ivory-50/70 uppercase tabular">
              {(index ?? 0) + 1} / {total}
              <span className="sr-only">{photo?.image.alt ? `: ${photo.image.alt}` : ""}</span>
            </p>
            <Dialog.Close className={controlClass}>
              <X aria-hidden className="size-5" />
              <span className="sr-only">Close the photo viewer</span>
            </Dialog.Close>
          </div>

          <div
            className="relative min-h-0 flex-1 touch-pan-y select-none"
            onPointerDown={handlePointerDown}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              pointerStart.current = null;
            }}
          >
            {photo ? (
              <Image
                key={photo.id}
                src={photo.image.url}
                alt={photo.image.alt}
                fill
                sizes="100vw"
                quality={85}
                priority
                placeholder={photo.image.blurDataUrl ? "blur" : "empty"}
                blurDataURL={photo.image.blurDataUrl ?? undefined}
                draggable={false}
                className="object-contain px-2 motion-safe:animate-in motion-safe:fade-in-0 motion-safe:duration-300 sm:px-20"
              />
            ) : null}
            <div className="pointer-events-none absolute inset-x-3 top-1/2 flex -translate-y-1/2 justify-between sm:inset-x-6">
              <button type="button" onClick={() => go(-1)} disabled={!hasPrevious} className={`pointer-events-auto ${controlClass}`}>
                <ChevronLeft aria-hidden className="size-5" />
                <span className="sr-only">Previous photo</span>
              </button>
              <button type="button" onClick={() => go(1)} disabled={!hasNext} className={`pointer-events-auto ${controlClass}`}>
                <ChevronRight aria-hidden className="size-5" />
                <span className="sr-only">Next photo</span>
              </button>
            </div>
          </div>

          <div className="min-h-16 px-4 py-4 text-center sm:px-6">
            {hasCaption ? (
              <p id={captionId} className="mx-auto max-w-2xl text-sm leading-relaxed text-ivory-50/85">
                {photo?.caption}
                {photo?.credit ? (
                  <span className="ml-2 font-display text-[0.65rem] font-semibold tracking-[0.14em] text-ivory-50/55 uppercase">
                    Photo: {photo.credit}
                  </span>
                ) : null}
              </p>
            ) : null}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
