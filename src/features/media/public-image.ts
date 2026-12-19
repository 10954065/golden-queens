import { and, eq, type SQL } from "drizzle-orm";
import type { AnyPgColumn } from "drizzle-orm/pg-core";
import { mediaAssets } from "@/db/schema";

/** An uploaded image that is safe to show on a public page. */
export interface PublicImage {
  url: string;
  alt: string;
  width: number | null;
  height: number | null;
  blurDataUrl: string | null;
}

/**
 * Join condition that only admits images the club has confirmed it holds
 * permission to publish. Anything else behaves as if no image were attached,
 * so an unconsented photo of a young player can never leak onto the site.
 */
export function consentedImageOn(foreignKey: AnyPgColumn): SQL {
  return and(
    eq(mediaAssets.id, foreignKey),
    eq(mediaAssets.kind, "image"),
    eq(mediaAssets.usageConsentConfirmed, true),
  ) as SQL;
}

/** Columns to select alongside `consentedImageOn`. */
export const publicImageColumns = {
  imageUrl: mediaAssets.url,
  imageAlt: mediaAssets.altText,
  imageWidth: mediaAssets.width,
  imageHeight: mediaAssets.height,
  imageBlur: mediaAssets.blurDataUrl,
};

export interface PublicImageRow {
  imageUrl: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageBlur: string | null;
}

export function toPublicImage(row: PublicImageRow): PublicImage | null {
  if (!row.imageUrl) return null;
  return {
    url: row.imageUrl,
    alt: row.imageAlt ?? "",
    width: row.imageWidth,
    height: row.imageHeight,
    blurDataUrl: row.imageBlur,
  };
}
