import { describe, expect, it } from "vitest";
import { isValidSlug } from "./slug";
import { headlineLines, initials, toParagraphs } from "./text";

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

describe("headlineLines", () => {
  it("puts the last word on its own line, closed with a full stop", () => {
    expect(headlineLines("Match Reports")).toEqual(["Match", "Reports."]);
    expect(headlineLines("Player Development News")).toEqual(["Player Development", "News."]);
  });

  it("keeps a single word on one line", () => {
    expect(headlineLines("Community")).toEqual(["Community."]);
  });

  it("does not add a second full stop to a title that already ends a sentence", () => {
    expect(headlineLines("  Matchday   at Tuba! ")).toEqual(["Matchday at", "Tuba!"]);
    expect(headlineLines("Training week.")).toEqual(["Training", "week."]);
  });
});
