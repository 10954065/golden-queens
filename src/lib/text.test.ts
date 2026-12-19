import { describe, expect, it } from "vitest";
import { isValidSlug } from "./slug";
import { initials, toParagraphs } from "./text";

describe("toParagraphs", () => {
  it("splits on blank lines and folds single line breaks", () => {
    expect(toParagraphs("First line\ncontinues.\n\n  Second paragraph.\r\n\r\nThird.")).toEqual([
      "First line continues.",
      "Second paragraph.",
      "Third.",
    ]);
  });

  it("returns nothing for empty or missing text", () => {
    expect(toParagraphs(null)).toEqual([]);
    expect(toParagraphs("  \n\n  ")).toEqual([]);
  });
});

describe("initials", () => {
  it("uses the first and last words", () => {
    expect(initials("Abena Akua Mensah")).toBe("AM");
    expect(initials("efua")).toBe("E");
    expect(initials("   ")).toBe("");
  });
});

describe("isValidSlug", () => {
  it("accepts lowercase hyphenated words only", () => {
    expect(isValidSlug("abena-mensah-2")).toBe(true);
    for (const slug of ["", "Abena", "abena_mensah", "-abena", "abena--mensah", "__no-players__", "a".repeat(121)]) {
      expect(isValidSlug(slug)).toBe(false);
    }
  });
});
