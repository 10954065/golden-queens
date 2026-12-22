import { formatLongDate } from "@/lib/format";
import type { GalleryCard } from "./repository";

/** "24 photos", "1 video", "12 photos and 2 videos". */
export function galleryContents({ photoCount, videoCount }: Pick<GalleryCard, "photoCount" | "videoCount">): string {
  const photos = photoCount ? `${photoCount} ${photoCount === 1 ? "photo" : "photos"}` : "";
  const videos = videoCount ? `${videoCount} ${videoCount === 1 ? "video" : "videos"}` : "";
  return [photos, videos].filter(Boolean).join(" and ");
}

/**
 * The calendar date of a gallery's match or event, written out
 * ("1 December 2026"). Read at midday UTC so the club's time zone never moves
 * it to another day. Null when there is no valid date.
 */
export function galleryDate(eventDate: string | null): string | null {
  if (!eventDate || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate)) return null;
  const date = new Date(`${eventDate}T12:00:00Z`);
  return Number.isNaN(date.getTime()) ? null : formatLongDate(date);
}
