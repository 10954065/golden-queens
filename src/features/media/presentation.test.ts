import { describe, expect, it } from "vitest";
import { galleryContents, galleryDate } from "./presentation";

describe("galleryContents", () => {
  it("describes photos, videos or both", () => {
    expect(galleryContents({ photoCount: 24, videoCount: 0 })).toBe("24 photos");
    expect(galleryContents({ photoCount: 0, videoCount: 1 })).toBe("1 video");
    expect(galleryContents({ photoCount: 1, videoCount: 2 })).toBe("1 photo and 2 videos");
  });
});

describe("galleryDate", () => {
  it("writes out the event date", () => {
    expect(galleryDate("2026-12-01")).toBe("1 December 2026");
  });

  it("returns null when there is no valid date", () => {
    expect(galleryDate(null)).toBeNull();
    expect(galleryDate("December 2026")).toBeNull();
    expect(galleryDate("2026-13-45")).toBeNull();
  });
});
