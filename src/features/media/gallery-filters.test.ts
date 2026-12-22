import { describe, expect, it } from "vitest";
import {
  ALL_GALLERIES,
  filterGalleries,
  galleryCategoryOptions,
  parseGalleryFilter,
  toGallerySearch,
  UNCATEGORISED,
} from "./gallery-filters";

const galleries = [
  { slug: "a", category: "training" as const },
  { slug: "b", category: "matches" as const },
  { slug: "c", category: "training" as const },
  { slug: "d", category: null },
];

describe("galleryCategoryOptions", () => {
  it("offers each category present, in editorial order, with counts, then other galleries", () => {
    expect(galleryCategoryOptions(galleries)).toEqual([
      { value: "matches", label: "Matches", count: 1 },
      { value: "training", label: "Training", count: 2 },
      { value: UNCATEGORISED, label: "Other", count: 1 },
    ]);
  });

  it("offers nothing for an empty list", () => {
    expect(galleryCategoryOptions([])).toEqual([]);
  });
});

describe("filterGalleries", () => {
  it("keeps everything for all galleries, otherwise one category", () => {
    expect(filterGalleries(galleries, ALL_GALLERIES).map((g) => g.slug)).toEqual(["a", "b", "c", "d"]);
    expect(filterGalleries(galleries, "training").map((g) => g.slug)).toEqual(["a", "c"]);
    expect(filterGalleries(galleries, UNCATEGORISED).map((g) => g.slug)).toEqual(["d"]);
  });
});

describe("gallery filter in the URL", () => {
  const options = galleryCategoryOptions(galleries);

  it("reads only categories that are on offer", () => {
    expect(parseGalleryFilter("?category=training", options)).toBe("training");
    expect(parseGalleryFilter("?category=events", options)).toBe(ALL_GALLERIES);
    expect(parseGalleryFilter("?category=%3Cscript%3E", options)).toBe(ALL_GALLERIES);
    expect(parseGalleryFilter("", options)).toBe(ALL_GALLERIES);
  });

  it("writes the category, or nothing for all galleries", () => {
    expect(toGallerySearch("training")).toBe("?category=training");
    expect(toGallerySearch(ALL_GALLERIES)).toBe("");
  });
});
