import type { ClubPhoto } from "@/lib/photos";
import type { GalleryPhoto } from "./repository";

/**
 * The club's own photo library on /media, built from the processed
 * photography manifest (src/content/photos.json). It sits beside the
 * database galleries rather than in them: the seed runs on every build, so
 * seeded galleries would come back after an editor deleted them.
 *
 * Captions come from the manifest's alt text, which describes the action
 * only. Nothing here names a player or dates a photo.
 */
export const CLUB_PHOTO_THEMES = [
  { value: "training", label: "Training", tags: ["training"] },
  { value: "games", label: "Games", tags: ["match"] },
  { value: "conditioning", label: "Conditioning", tags: ["physical"] },
  { value: "together", label: "Together", tags: ["team", "unity"] },
  { value: "portraits", label: "Portraits", tags: ["portrait"] },
] as const satisfies readonly { value: string; label: string; tags: readonly string[] }[];

export type ClubPhotoTheme = (typeof CLUB_PHOTO_THEMES)[number]["value"];

/** The sentinel contains an underscore, which no theme value has, so they cannot collide. */
export const ALL_CLUB_PHOTOS = "_all";

export type ClubPhotoFilter = ClubPhotoTheme | typeof ALL_CLUB_PHOTOS;

export interface LibraryPhoto extends GalleryPhoto {
  /** CSS object-position for cropped tiles, from the manifest. */
  focus: string;
  themes: readonly ClubPhotoTheme[];
}

export interface ClubPhotoThemeOption {
  value: ClubPhotoFilter;
  label: string;
  count: number;
}

type ManifestPhoto = ClubPhoto & { slug: string };

function themesOf(tags: readonly string[]): ClubPhotoTheme[] {
  return CLUB_PHOTO_THEMES.filter((theme) => theme.tags.some((tag) => tags.includes(tag))).map((theme) => theme.value);
}

export function toLibraryPhoto(photo: ManifestPhoto): LibraryPhoto {
  return {
    id: photo.slug,
    kind: "photo",
    image: {
      url: photo.src,
      alt: photo.alt,
      width: photo.width,
      height: photo.height,
      blurDataUrl: photo.blurDataURL || null,
    },
    caption: null,
    credit: null,
    focus: photo.focus,
    themes: themesOf(photo.tags),
  };
}

/** Every manifest photo, in manifest order (grouped by subject in scripts/process-assets.mjs). */
export function buildClubLibrary(photos: readonly ManifestPhoto[]): LibraryPhoto[] {
  return photos.map(toLibraryPhoto);
}

/** "All", then one option per theme that has photos, in display order. */
export function clubPhotoThemeOptions(photos: readonly LibraryPhoto[]): ClubPhotoThemeOption[] {
  const themes = CLUB_PHOTO_THEMES.map(({ value, label }) => ({
    value,
    label,
    count: photos.filter((photo) => photo.themes.includes(value)).length,
  })).filter((option) => option.count > 0);
  return [{ value: ALL_CLUB_PHOTOS, label: "All", count: photos.length }, ...themes];
}

export function filterClubPhotos(photos: readonly LibraryPhoto[], filter: ClubPhotoFilter): LibraryPhoto[] {
  return filter === ALL_CLUB_PHOTOS ? [...photos] : photos.filter((photo) => photo.themes.includes(filter));
}

/** Title for the full-screen viewer, naming the theme when one is chosen. */
export function clubLibraryTitle(filter: ClubPhotoFilter): string {
  const theme = CLUB_PHOTO_THEMES.find((option) => option.value === filter);
  return theme ? `Club photography: ${theme.label}` : "Club photography";
}
