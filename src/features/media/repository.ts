import { and, asc, desc, eq, inArray, isNotNull, lte, or, sql, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import type { GalleryCategory } from "@/content/gallery-categories";
import type { Database } from "@/db/client";
import { galleries, galleryItems, mediaAssets } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "./public-image";
import { toVideoEmbed, VIDEO_ID_PATTERNS, type VideoEmbed } from "./video";

export interface GalleryCard {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: GalleryCategory | null;
  /** ISO calendar date of the match or event, when the editor gave one. */
  eventDate: string | null;
  publishedAt: Date;
  cover: PublicImage | null;
  photoCount: number;
  videoCount: number;
  isDemo: boolean;
}

export interface GalleryPhoto {
  id: string;
  kind: "photo";
  image: PublicImage;
  caption: string | null;
  credit: string | null;
}

export interface GalleryVideo {
  id: string;
  kind: "video";
  title: string;
  video: VideoEmbed;
  /** An uploaded poster frame; otherwise the provider's thumbnail, when there is one. */
  poster: PublicImage | null;
  caption: string | null;
  credit: string | null;
}

export type GalleryEntry = GalleryPhoto | GalleryVideo;

export interface GalleryDetail extends GalleryCard {
  items: GalleryEntry[];
}

export interface VideoHighlight extends Omit<GalleryVideo, "kind"> {
  gallery: { slug: string; title: string };
  isDemo: boolean;
}

/** Published galleries whose publication time has arrived. */
function isLiveGallery(now: Date): SQL {
  return and(eq(galleries.status, "published"), lte(galleries.publishedAt, now)) as SQL;
}

const playableVideo = or(
  and(sql`lower(${mediaAssets.videoProvider}) = 'youtube'`, sql`${mediaAssets.videoId} ~ ${VIDEO_ID_PATTERNS.youtube}`),
  and(sql`lower(${mediaAssets.videoProvider}) = 'vimeo'`, sql`${mediaAssets.videoId} ~ ${VIDEO_ID_PATTERNS.vimeo}`),
) as SQL;

/**
 * Join condition for gallery media that may be shown publicly: the club has
 * confirmed permission to publish it, and it is a stored image or a video
 * that can be embedded. Anything else behaves as if it were not in the gallery.
 */
function publishableMediaOn(foreignKey: AnyPgColumn): SQL {
  return and(
    eq(mediaAssets.id, foreignKey),
    eq(mediaAssets.usageConsentConfirmed, true),
    or(and(eq(mediaAssets.kind, "image"), isNotNull(mediaAssets.url)), and(eq(mediaAssets.kind, "video"), playableVideo)),
  ) as SQL;
}

const newestFirst = [sql`${galleries.eventDate} DESC NULLS LAST`, desc(galleries.publishedAt), asc(galleries.slug)];

const galleryColumns = {
  id: galleries.id,
  slug: galleries.slug,
  title: galleries.title,
  description: galleries.description,
  category: galleries.category,
  eventDate: galleries.eventDate,
  publishedAt: galleries.publishedAt,
  isDemo: galleries.isDemo,
  ...publicImageColumns,
};

const itemColumns = {
  itemId: galleryItems.id,
  itemCaption: galleryItems.caption,
  mediaId: mediaAssets.id,
  kind: mediaAssets.kind,
  url: mediaAssets.url,
  altText: mediaAssets.altText,
  width: mediaAssets.width,
  height: mediaAssets.height,
  blurDataUrl: mediaAssets.blurDataUrl,
  caption: mediaAssets.caption,
  credit: mediaAssets.credit,
  videoProvider: mediaAssets.videoProvider,
  videoId: mediaAssets.videoId,
};

type ItemRow = { [K in keyof typeof itemColumns]: (typeof itemColumns)[K]["_"]["data"] | null } & { itemId: string };

function toEntry(row: ItemRow): GalleryEntry | null {
  const caption = row.itemCaption ?? row.caption;
  const image = row.url
    ? { url: row.url, alt: row.altText ?? "", width: row.width, height: row.height, blurDataUrl: row.blurDataUrl }
    : null;
  if (row.kind === "image") {
    return image ? { id: row.itemId, kind: "photo", image, caption, credit: row.credit } : null;
  }
  const video = toVideoEmbed(row.videoProvider, row.videoId);
  if (!video) return null;
  return { id: row.itemId, kind: "video", title: row.altText ?? "", video, poster: image, caption, credit: row.credit };
}

type GalleryRow = Awaited<ReturnType<typeof selectGalleryRows>>[number];

function selectGalleryRows(db: Database, where: SQL) {
  return db
    .select(galleryColumns)
    .from(galleries)
    .leftJoin(mediaAssets, consentedImageOn(galleries.coverId))
    .where(where)
    .orderBy(...newestFirst);
}

function toCard(row: GalleryRow, counts: { photos: number; videos: number }, cover: PublicImage | null): GalleryCard | null {
  if (!row.publishedAt) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    description: row.description,
    category: row.category,
    eventDate: row.eventDate,
    publishedAt: row.publishedAt,
    cover: toPublicImage(row) ?? cover,
    photoCount: counts.photos,
    videoCount: counts.videos,
    isDemo: row.isDemo,
  };
}

async function countItems(db: Database, galleryIds: string[]): Promise<Map<string, { photos: number; videos: number }>> {
  if (galleryIds.length === 0) return new Map();
  const rows = await db
    .select({
      galleryId: galleryItems.galleryId,
      photos: sql<number>`count(*) filter (where ${mediaAssets.kind} = 'image')`.mapWith(Number),
      videos: sql<number>`count(*) filter (where ${mediaAssets.kind} = 'video')`.mapWith(Number),
    })
    .from(galleryItems)
    .innerJoin(mediaAssets, publishableMediaOn(galleryItems.mediaId))
    .where(inArray(galleryItems.galleryId, galleryIds))
    .groupBy(galleryItems.galleryId);
  return new Map(rows.map((row) => [row.galleryId, { photos: row.photos, videos: row.videos }]));
}

/** The first publishable photo of each gallery, for galleries without a usable chosen cover. */
async function fallbackCovers(db: Database, galleryIds: string[]): Promise<Map<string, PublicImage>> {
  if (galleryIds.length === 0) return new Map();
  const rows = await db
    .selectDistinctOn([galleryItems.galleryId], { galleryId: galleryItems.galleryId, ...publicImageColumns })
    .from(galleryItems)
    .innerJoin(mediaAssets, consentedImageOn(galleryItems.mediaId))
    .where(inArray(galleryItems.galleryId, galleryIds))
    .orderBy(galleryItems.galleryId, asc(galleryItems.sortOrder), asc(galleryItems.id));
  return new Map(rows.flatMap((row) => {
    const image = toPublicImage(row);
    return image ? [[row.galleryId, image] as const] : [];
  }));
}

/** Live galleries with at least one publishable photo or video, most recent event first. */
export async function listGalleries(db: Database, now: Date = new Date()): Promise<GalleryCard[]> {
  const rows = await selectGalleryRows(db, isLiveGallery(now));
  const ids = rows.map((row) => row.id);
  const counts = await countItems(db, ids);
  const covers = await fallbackCovers(db, rows.filter((row) => !row.imageUrl).map((row) => row.id));
  return rows.flatMap((row) => {
    const count = counts.get(row.id);
    if (!count || count.photos + count.videos === 0) return [];
    return toCard(row, count, covers.get(row.id) ?? null) ?? [];
  });
}

/**
 * One live gallery with its publishable items in order, or null. A live
 * gallery whose items are all still awaiting consent is returned empty.
 */
export async function findGallery(db: Database, slug: string, now: Date = new Date()): Promise<GalleryDetail | null> {
  const [row] = await selectGalleryRows(db, and(eq(galleries.slug, slug), isLiveGallery(now)) as SQL).limit(1);
  if (!row) return null;
  const itemRows = await db
    .select(itemColumns)
    .from(galleryItems)
    .innerJoin(mediaAssets, publishableMediaOn(galleryItems.mediaId))
    .where(eq(galleryItems.galleryId, row.id))
    .orderBy(asc(galleryItems.sortOrder), asc(galleryItems.id));
  const items = itemRows.flatMap((item) => toEntry(item) ?? []);
  const photos = items.filter((item): item is GalleryPhoto => item.kind === "photo");
  const card = toCard(row, { photos: photos.length, videos: items.length - photos.length }, photos[0]?.image ?? null);
  return card ? { ...card, items } : null;
}

/** Publishable videos from live galleries, newest gallery first; a video in several galleries is listed once. */
export async function listLatestVideos(db: Database, limit: number, now: Date = new Date()): Promise<VideoHighlight[]> {
  const rows = await db
    .select({ ...itemColumns, gallerySlug: galleries.slug, galleryTitle: galleries.title, isDemo: galleries.isDemo })
    .from(galleryItems)
    .innerJoin(galleries, and(eq(galleries.id, galleryItems.galleryId), isLiveGallery(now)))
    .innerJoin(mediaAssets, and(publishableMediaOn(galleryItems.mediaId), eq(mediaAssets.kind, "video")))
    .orderBy(...newestFirst, asc(galleryItems.sortOrder), asc(galleryItems.id))
    .limit(limit * 3);

  const seen = new Set<string>();
  const highlights: VideoHighlight[] = [];
  for (const row of rows) {
    if (highlights.length === limit) break;
    if (!row.mediaId || seen.has(row.mediaId)) continue;
    const entry = toEntry(row);
    if (entry?.kind !== "video") continue;
    seen.add(row.mediaId);
    highlights.push({
      id: entry.id,
      title: entry.title,
      video: entry.video,
      poster: entry.poster,
      caption: entry.caption,
      credit: entry.credit,
      gallery: { slug: row.gallerySlug, title: row.galleryTitle },
      isDemo: row.isDemo,
    });
  }
  return highlights;
}

export async function listGallerySlugs(db: Database, now: Date = new Date()): Promise<string[]> {
  const rows = await db.select({ slug: galleries.slug }).from(galleries).where(isLiveGallery(now)).orderBy(...newestFirst);
  return rows.map((row) => row.slug);
}
