import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { SLUG_PATTERN } from "../../lib/slug";
import { users } from "./auth";
import { id, isDemo, timestamps, tstz } from "./columns";
import { contentStatus, galleryCategory, mediaKind } from "./enums";

/**
 * Uploaded images and embedded videos. Images live in a storage driver
 * (local disk in development, Vercel Blob when configured); videos are
 * provider embeds (e.g. YouTube) referenced by id, never re-hosted.
 */
export const mediaAssets = pgTable(
  "media_assets",
  {
    id: id(),
    kind: mediaKind("kind").notNull(),
    storageDriver: text("storage_driver"),
    storageKey: text("storage_key"),
    url: text("url"),
    mimeType: text("mime_type"),
    byteSize: integer("byte_size"),
    width: integer("width"),
    height: integer("height"),
    blurDataUrl: text("blur_data_url"),
    videoProvider: text("video_provider"),
    videoId: text("video_id"),
    altText: text("alt_text").notNull().default(""),
    caption: text("caption"),
    credit: text("credit"),
    /**
     * Confirms the club holds permission to publish this asset (essential when
     * it shows identifiable people, many of whom may be minors). Galleries and
     * pages only publish assets with this set, enforced by the admin layer.
     */
    usageConsentConfirmed: boolean("usage_consent_confirmed").notNull().default(false),
    usageConsentNote: text("usage_consent_note"),
    uploadedBy: uuid("uploaded_by").references(() => users.id, { onDelete: "set null" }),
    ...timestamps,
  },
  (t) => [
    index("media_assets_kind_idx").on(t.kind, t.createdAt),
    index("media_assets_uploaded_by_idx").on(t.uploadedBy),
    check(
      "media_assets_dimensions_check",
      sql`(${t.width} IS NULL OR ${t.width} > 0) AND (${t.height} IS NULL OR ${t.height} > 0) AND (${t.byteSize} IS NULL OR ${t.byteSize} > 0)`,
    ),
    check(
      "media_assets_source_check",
      sql`(${t.kind} = 'image' AND ${t.url} IS NOT NULL) OR (${t.kind} = 'video' AND ${t.videoProvider} IS NOT NULL AND ${t.videoId} IS NOT NULL)`,
    ),
  ],
);

/**
 * A published collection of photographs and videos (/media/<slug>). Only
 * items whose asset has usage consent confirmed are ever shown publicly.
 */
export const galleries = pgTable(
  "galleries",
  {
    id: id(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    description: text("description"),
    category: galleryCategory("category"),
    eventDate: date("event_date", { mode: "string" }),
    coverId: uuid("cover_id").references(() => mediaAssets.id, { onDelete: "set null" }),
    status: contentStatus("status").notNull().default("draft"),
    publishedAt: tstz("published_at"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("galleries_slug_key").on(t.slug),
    // Inlined as a literal: DDL cannot take bound parameters.
    check("galleries_slug_check", sql`${t.slug} ~ ${sql.raw(`'${SLUG_PATTERN}'`)}`),
    index("galleries_status_idx").on(t.status, t.publishedAt),
    index("galleries_cover_idx").on(t.coverId),
    check("galleries_published_at_check", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
  ],
);

export const galleryItems = pgTable(
  "gallery_items",
  {
    id: id(),
    galleryId: uuid("gallery_id")
      .notNull()
      .references(() => galleries.id, { onDelete: "cascade" }),
    mediaId: uuid("media_id")
      .notNull()
      .references(() => mediaAssets.id, { onDelete: "cascade" }),
    caption: text("caption"),
    sortOrder: integer("sort_order").notNull().default(0),
  },
  (t) => [
    uniqueIndex("gallery_items_gallery_media_key").on(t.galleryId, t.mediaId),
    index("gallery_items_order_idx").on(t.galleryId, t.sortOrder),
    index("gallery_items_media_idx").on(t.mediaId),
  ],
);

export type MediaAsset = typeof mediaAssets.$inferSelect;
export type NewMediaAsset = typeof mediaAssets.$inferInsert;
export type Gallery = typeof galleries.$inferSelect;
export type GalleryItem = typeof galleryItems.$inferSelect;
