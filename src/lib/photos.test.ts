import { describe, expect, it } from "vitest";
import { allPhotos, getPhoto, getPhotosByTag } from "./photos";

describe("club photo manifest", () => {
  const photos = allPhotos();

  it("contains the curated, processed photographs", () => {
    expect(photos.length).toBeGreaterThanOrEqual(40);
  });

  it("gives every photo usable dimensions, a blur placeholder and a local src", () => {
    for (const photo of photos) {
      expect(photo.src).toMatch(/^\/images\/club\/[a-z0-9-]+\.jpg$/);
      expect(photo.width).toBeGreaterThan(0);
      expect(photo.height).toBeGreaterThan(0);
      expect(photo.blurDataURL).toMatch(/^data:image\//);
    }
  });

  it("gives every photo descriptive alt text that never names an individual", () => {
    for (const photo of photos) {
      expect(photo.alt.length).toBeGreaterThan(20);
      // Alt text describes the scene; players are not identified from stock photos.
      expect(photo.alt).not.toMatch(/\b(named|called)\b/i);
    }
  });

  it("looks up a photo by slug", () => {
    expect(getPhoto("number-ten").src).toBe("/images/club/number-ten.jpg");
  });

  it("filters photos by tag", () => {
    const tagged = getPhotosByTag("training");

    expect(tagged.length).toBeGreaterThan(0);
    expect(tagged.every((photo) => photo.tags.includes("training"))).toBe(true);
    expect(getPhotosByTag("no-such-tag")).toEqual([]);
  });
});
