import { describe, expect, it } from "vitest";
import { allPhotos } from "@/lib/photos";
import {
  ALL_CLUB_PHOTOS,
  buildClubLibrary,
  clubLibraryTitle,
  clubPhotoThemeOptions,
  filterClubPhotos,
  toLibraryPhoto,
} from "./club-library";

function manifestPhoto(slug: string, tags: string[], blurDataURL = "data:image/jpeg;base64,AAAA") {
  return {
    slug,
    src: `/images/club/${slug}.jpg`,
    width: 1200,
    height: 1600,
    alt: `Alt text for ${slug}.`,
    focus: "50% 40%",
    tags,
    blurDataURL,
  };
}

const sample = buildClubLibrary([
  manifestPhoto("drill", ["training"]),
  manifestPhoto("hurdles", ["training", "physical"]),
  manifestPhoto("duel", ["match", "hero"]),
  manifestPhoto("huddle", ["unity", "night"]),
  manifestPhoto("rest", ["welfare"]),
]);

describe("toLibraryPhoto", () => {
  it("maps a manifest photo to a gallery photo with no caption or credit", () => {
    expect(toLibraryPhoto(manifestPhoto("drill", ["training", "hero"]))).toEqual({
      id: "drill",
      kind: "photo",
      image: {
        url: "/images/club/drill.jpg",
        alt: "Alt text for drill.",
        width: 1200,
        height: 1600,
        blurDataUrl: "data:image/jpeg;base64,AAAA",
      },
      caption: null,
      credit: null,
      focus: "50% 40%",
      themes: ["training"],
    });
  });

  it("puts a photo in every theme one of its tags belongs to, in display order", () => {
    expect(toLibraryPhoto(manifestPhoto("lineup", ["unity", "team", "portrait", "training"])).themes).toEqual([
      "training",
      "together",
      "portraits",
    ]);
  });

  it("drops an empty blur placeholder", () => {
    expect(toLibraryPhoto(manifestPhoto("drill", ["training"], "")).image.blurDataUrl).toBeNull();
  });
});

describe("clubPhotoThemeOptions", () => {
  it("offers all photos, then each theme with photos, with counts", () => {
    expect(clubPhotoThemeOptions(sample)).toEqual([
      { value: ALL_CLUB_PHOTOS, label: "All", count: 5 },
      { value: "training", label: "Training", count: 2 },
      { value: "games", label: "Games", count: 1 },
      { value: "conditioning", label: "Conditioning", count: 1 },
      { value: "together", label: "Together", count: 1 },
    ]);
  });

  it("offers only all photos for an empty library", () => {
    expect(clubPhotoThemeOptions([])).toEqual([{ value: ALL_CLUB_PHOTOS, label: "All", count: 0 }]);
  });
});

describe("filterClubPhotos", () => {
  it("keeps every photo for all, including untagged ones, otherwise one theme", () => {
    expect(filterClubPhotos(sample, ALL_CLUB_PHOTOS).map((photo) => photo.id)).toEqual([
      "drill",
      "hurdles",
      "duel",
      "huddle",
      "rest",
    ]);
    expect(filterClubPhotos(sample, "training").map((photo) => photo.id)).toEqual(["drill", "hurdles"]);
    expect(filterClubPhotos(sample, "portraits")).toEqual([]);
  });

  it("returns a new array for all photos", () => {
    expect(filterClubPhotos(sample, ALL_CLUB_PHOTOS)).not.toBe(sample);
  });
});

describe("clubLibraryTitle", () => {
  it("names the theme when one is chosen", () => {
    expect(clubLibraryTitle(ALL_CLUB_PHOTOS)).toBe("Club photography");
    expect(clubLibraryTitle("conditioning")).toBe("Club photography: Conditioning");
  });
});

describe("the club's photo library", () => {
  const library = buildClubLibrary(allPhotos());

  it("includes every processed photo once, each with alt text and dimensions", () => {
    expect(library.length).toBe(allPhotos().length);
    expect(new Set(library.map((photo) => photo.id)).size).toBe(library.length);
    for (const photo of library) {
      expect(photo.image.alt.length).toBeGreaterThan(10);
      expect(photo.image.width).toBeGreaterThan(0);
      expect(photo.image.height).toBeGreaterThan(0);
      expect(photo.image.url).toMatch(/^\/images\/club\/[a-z0-9-]+\.jpg$/);
    }
  });

  it("captions nothing, so no photo can be read as naming a player or dating an event", () => {
    expect(library.every((photo) => photo.caption === null && photo.credit === null)).toBe(true);
  });

  it("offers every theme", () => {
    expect(clubPhotoThemeOptions(library).map((option) => option.value)).toEqual([
      ALL_CLUB_PHOTOS,
      "training",
      "games",
      "conditioning",
      "together",
      "portraits",
    ]);
  });
});
