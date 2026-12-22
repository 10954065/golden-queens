/**
 * What a media gallery covers, as named in the club brief. The values match
 * the `gallery_category` database enum (checked by a test).
 */
export const GALLERY_CATEGORIES = [
  { value: "matches", label: "Matches", description: "Photography from confirmed matches." },
  { value: "training", label: "Training", description: "Training sessions and player development." },
  { value: "team", label: "Team", description: "Squad and team photographs." },
  { value: "events", label: "Events", description: "Club events and occasions." },
  { value: "community", label: "Community", description: "Players, families, partners and the wider community." },
  { value: "highlights", label: "Highlights", description: "Video highlights and match moments." },
] as const;

export type GalleryCategory = (typeof GALLERY_CATEGORIES)[number]["value"];

export function galleryCategoryLabel(value: GalleryCategory): string {
  return GALLERY_CATEGORIES.find((category) => category.value === value)?.label ?? value;
}
