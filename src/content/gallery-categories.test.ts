import { describe, expect, it } from "vitest";
import { galleryCategory } from "@/db/schema/enums";
import { GALLERY_CATEGORIES, galleryCategoryLabel } from "./gallery-categories";

describe("gallery categories", () => {
  it("label every value of the database enum, in the same order", () => {
    expect(GALLERY_CATEGORIES.map((category) => category.value)).toEqual(galleryCategory.enumValues);
  });

  it("give each category a readable label", () => {
    expect(galleryCategoryLabel("matches")).toBe("Matches");
    expect(galleryCategoryLabel("highlights")).toBe("Highlights");
  });
});
