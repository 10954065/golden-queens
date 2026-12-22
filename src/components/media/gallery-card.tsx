import Image from "next/image";
import Link from "next/link";
import { Images, PlayCircle } from "lucide-react";
import { CrownMark } from "@/components/brand/crown-mark";
import { DemoBadge } from "@/components/feedback/demo-badge";
import { galleryCategoryLabel } from "@/content/gallery-categories";
import { galleryContents, galleryDate } from "@/features/media/presentation";
import type { GalleryCard as GalleryCardData } from "@/features/media/repository";

/** A gallery in the media listing: cover, category, title, date and what it holds. */
export function GalleryCard({ gallery }: { gallery: GalleryCardData }) {
  const date = galleryDate(gallery.eventDate);
  return (
    <Link href={`/media/${gallery.slug}`} className="group flex h-full flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-[4px] bg-navy-950">
        {gallery.cover ? (
          <Image
            src={gallery.cover.url}
            alt=""
            fill
            sizes="(min-width: 1024px) 31vw, (min-width: 640px) 47vw, 100vw"
            placeholder={gallery.cover.blurDataUrl ? "blur" : "empty"}
            blurDataURL={gallery.cover.blurDataUrl ?? undefined}
            className="object-cover transition-transform duration-700 ease-out-expo group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-navy-800 to-navy-950">
            <CrownMark className="w-16 text-gold-400/30" />
          </div>
        )}
        <div aria-hidden className="absolute inset-0 bg-linear-to-t from-navy-950/70 via-transparent to-transparent" />
        <p className="absolute bottom-3 left-4 flex items-center gap-3 font-display text-[0.68rem] font-semibold tracking-[0.14em] text-ivory-50 uppercase">
          {gallery.photoCount ? (
            <span className="inline-flex items-center gap-1.5">
              <Images aria-hidden className="size-3.5 text-gold-300" />
              {gallery.photoCount}
            </span>
          ) : null}
          {gallery.videoCount ? (
            <span className="inline-flex items-center gap-1.5">
              <PlayCircle aria-hidden className="size-3.5 text-gold-300" />
              {gallery.videoCount}
            </span>
          ) : null}
          <span className="sr-only">{galleryContents(gallery)}</span>
        </p>
      </div>
      <div className="mt-5">
        {gallery.isDemo ? <DemoBadge compact className="mb-3" /> : null}
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 font-display text-[0.7rem] font-semibold tracking-[0.14em] text-stone-500 uppercase">
          {gallery.category ? <span className="text-crimson-600">{galleryCategoryLabel(gallery.category)}</span> : null}
          {date ? <time dateTime={gallery.eventDate ?? undefined}>{date}</time> : null}
        </p>
        <h3 className="mt-3 font-display text-xl leading-snug font-bold text-balance text-navy-950 group-hover:text-navy-700">
          {gallery.title}
        </h3>
      </div>
    </Link>
  );
}
