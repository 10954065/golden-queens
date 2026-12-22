"use client";

import { useState } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { cn } from "cn";
import { CrownMark } from "@/components/brand/crown-mark";
import type { PublicImage } from "@/features/media/public-image";
import type { VideoEmbed } from "@/features/media/video";

const PROVIDER_NAMES = { youtube: "YouTube", vimeo: "Vimeo" } as const;

/**
 * A video that loads nothing from the provider until the visitor presses
 * play: before that it is a poster and a link to the video's own page (which
 * is also what visitors without JavaScript get). The player then loads
 * through YouTube's privacy-enhanced domain or with Vimeo's do-not-track flag.
 */
export function VideoPlayer({
  video,
  title,
  poster,
  sizes = "(min-width: 1024px) 50vw, 100vw",
  className,
}: {
  video: VideoEmbed;
  title: string;
  poster: PublicImage | null;
  sizes?: string;
  className?: string;
}) {
  const [isPlaying, setIsPlaying] = useState(false);
  const provider = PROVIDER_NAMES[video.provider];
  const label = title || `Video on ${provider}`;
  const posterUrl = poster?.url ?? video.thumbnailUrl;

  return (
    <div className={cn("relative aspect-video overflow-hidden rounded-[4px] bg-navy-950", className)}>
      {isPlaying ? (
        <iframe
          ref={(frame) => frame?.focus()}
          src={video.embedUrl}
          title={label}
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          referrerPolicy="strict-origin-when-cross-origin"
          className="absolute inset-0 size-full border-0"
        />
      ) : (
        <a
          href={video.watchUrl}
          onClick={(event) => {
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.button !== 0) return;
            event.preventDefault();
            setIsPlaying(true);
          }}
          className="group absolute inset-0 flex items-center justify-center focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-gold-400"
        >
          {posterUrl ? (
            <Image
              src={posterUrl}
              alt=""
              fill
              sizes={sizes}
              placeholder={poster?.blurDataUrl ? "blur" : "empty"}
              blurDataURL={poster?.blurDataUrl ?? undefined}
              className="object-cover opacity-80 transition duration-500 group-hover:scale-[1.03] group-hover:opacity-95 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
            />
          ) : (
            <span className="absolute inset-0 flex items-center justify-center bg-linear-to-br from-navy-800 to-navy-950">
              <CrownMark className="w-20 text-gold-400/20" />
            </span>
          )}
          <span aria-hidden className="absolute inset-0 bg-linear-to-t from-navy-950/80 via-navy-950/10 to-transparent" />
          <span className="relative flex size-16 items-center justify-center rounded-full bg-gold-400 text-navy-950 shadow-lg shadow-navy-950/40 transition-transform duration-300 group-hover:scale-110 motion-reduce:transition-none sm:size-20">
            <Play aria-hidden className="ml-1 size-7 fill-current sm:size-8" />
          </span>
          <span className="sr-only">Play video: {label}</span>
          <span
            aria-hidden
            className="absolute bottom-3 left-4 font-display text-[0.65rem] font-semibold tracking-[0.16em] text-ivory-50/80 uppercase"
          >
            Plays from {provider}
          </span>
        </a>
      )}
    </div>
  );
}
