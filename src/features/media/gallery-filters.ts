import { GALLERY_CATEGORIES, type GalleryCategory } from "@/content/gallery-categories";

/**
 * Category filter for the gallery list. The sentinel values contain an
 * underscore, which no category value has, so they cannot collide.
 */
export const ALL_GALLERIES = "_all";
export const UNCATEGORISED = "_other";

export type GalleryFilter = GalleryCategory | typeof ALL_GALLERIES | typeof UNCATEGORISED;

export interface GalleryFilterOption {
  value: GalleryFilter;
  label: string;
  count: number;
}

type FilterableGallery = { category: GalleryCategory | null };

function keyOf(gallery: FilterableGallery): GalleryFilter {
  return gallery.category ?? UNCATEGORISED;
}

/** One option per category in the list, in editorial order, then galleries without a category. */
export function galleryCategoryOptions(galleries: readonly FilterableGallery[]): GalleryFilterOption[] {
  const count = (value: GalleryFilter) => galleries.filter((gallery) => keyOf(gallery) === value).length;
  const categories = GALLERY_CATEGORIES.map(({ value, label }) => ({ value, label, count: count(value) }));
  const other = { value: UNCATEGORISED, label: "Other", count: count(UNCATEGORISED) } as const;
  return [...categories, other].filter((option) => option.count > 0);
}

export function filterGalleries<T extends FilterableGallery>(galleries: readonly T[], filter: GalleryFilter): T[] {
  return filter === ALL_GALLERIES ? [...galleries] : galleries.filter((gallery) => keyOf(gallery) === filter);
}

/** Reads `?category=` from a URL query, accepting only categories offered in the list. */
export function parseGalleryFilter(search: string, options: readonly GalleryFilterOption[]): GalleryFilter {
  const value = new URLSearchParams(search).get("category");
  return options.find((option) => option.value === value)?.value ?? ALL_GALLERIES;
}

export function toGallerySearch(filter: GalleryFilter): string {
  return filter === ALL_GALLERIES ? "" : `?category=${encodeURIComponent(filter)}`;
}
