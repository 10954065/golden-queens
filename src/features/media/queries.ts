import "server-only";
import { cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { cacheForClock } from "@/lib/cache-life";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  findGallery,
  listGalleries,
  listGallerySlugs,
  listLatestVideos,
  type GalleryCard,
  type GalleryDetail,
  type VideoHighlight,
} from "./repository";

/*
 * Cached public reads for the media pages. A gallery can be scheduled to go
 * live later, so results refresh at most every minute. Admin edits to
 * galleries must call updateTag(CACHE_TAGS.galleries); edits to an asset
 * (consent, caption, alt text) CACHE_TAGS.media.
 */

export interface MediaOverview {
  galleries: GalleryCard[];
  videos: VideoHighlight[];
  /** False when the database could not be read; the page says so instead of showing an empty list. */
  ok: boolean;
}

const EMPTY_OVERVIEW = { galleries: [], videos: [] };
const LATEST_VIDEOS = 3;

export async function getMediaOverview(): Promise<MediaOverview> {
  "use cache";
  cacheTag(CACHE_TAGS.galleries, CACHE_TAGS.media);
  const result = await runPublicQuery("media.overview", EMPTY_OVERVIEW, async (db) => {
    const now = new Date();
    const [galleries, videos] = await Promise.all([listGalleries(db, now), listLatestVideos(db, LATEST_VIDEOS, now)]);
    return { galleries, videos };
  });
  cacheForClock(result.ok);
  return { ...result.value, ok: result.ok };
}

export async function getGallerySlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CACHE_TAGS.galleries);
  const result = await runPublicQuery("media.slugs", [], (db) => listGallerySlugs(db));
  cacheForClock(result.ok);
  return result.value;
}

export type GalleryLookup =
  | { status: "found"; gallery: GalleryDetail }
  | { status: "missing" }
  /** The database could not be read: show a temporary notice, never a 404. */
  | { status: "unavailable" };

export async function getGallery(slug: string): Promise<GalleryLookup> {
  "use cache";
  cacheTag(CACHE_TAGS.galleries, CACHE_TAGS.media);
  const result = await runPublicQuery<GalleryLookup>("media.gallery", { status: "unavailable" }, async (db) => {
    const gallery = await findGallery(db, slug);
    return gallery ? { status: "found", gallery } : { status: "missing" };
  });
  cacheForClock(result.ok);
  return result.value;
}
