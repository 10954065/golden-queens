import { describe, expect, it } from "vitest";
import {
  ARTICLES_PER_PAGE,
  articleByline,
  newsPath,
  pageCount,
  pageOffset,
  pageWindow,
  parsePageNumber,
  shareLinks,
} from "./presentation";

describe("articleByline", () => {
  it("uses the byline the editor gave", () => {
    expect(articleByline("  Media Team ")).toBe("Media Team");
  });

  it("credits the club when there is no byline", () => {
    expect(articleByline(null)).toBe("Golden Queens SC");
    expect(articleByline("   ")).toBe("Golden Queens SC");
  });
});

describe("parsePageNumber", () => {
  it("accepts whole page numbers from 1", () => {
    expect(parsePageNumber("1")).toBe(1);
    expect(parsePageNumber("12")).toBe(12);
  });

  it("rejects anything else", () => {
    for (const raw of ["0", "-1", "01", "1.5", "two", "", "99999", "__none__"]) {
      expect(parsePageNumber(raw), raw).toBeNull();
    }
  });
});

describe("pagination", () => {
  it("always has at least one page", () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(ARTICLES_PER_PAGE)).toBe(1);
    expect(pageCount(ARTICLES_PER_PAGE + 1)).toBe(2);
  });

  it("offsets each page by the page size", () => {
    expect(pageOffset(1)).toBe(0);
    expect(pageOffset(3)).toBe(ARTICLES_PER_PAGE * 2);
  });

  it("builds listing paths with page one at the plain address", () => {
    expect(newsPath({ page: 1 })).toBe("/news");
    expect(newsPath({ page: 2 })).toBe("/news/page/2");
    expect(newsPath({ page: 1, category: "match-reports" })).toBe("/news/category/match-reports");
    expect(newsPath({ page: 3, category: "match-reports" })).toBe("/news/category/match-reports/page/3");
  });
});

describe("shareLinks", () => {
  it("builds plain share links that load no third-party scripts", () => {
    const links = shareLinks("https://example.org/news/a-b", "Season & squad");
    expect(links.map((link) => link.key)).toEqual(["whatsapp", "facebook", "x", "linkedin", "email"]);
    const href = Object.fromEntries(links.map((link) => [link.key, link.href]));
    expect(href.whatsapp).toBe("https://wa.me/?text=Season%20%26%20squad%20https%3A%2F%2Fexample.org%2Fnews%2Fa-b");
    expect(href.facebook).toBe("https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Fexample.org%2Fnews%2Fa-b");
    expect(href.x).toBe(
      "https://x.com/intent/post?text=Season%20%26%20squad&url=https%3A%2F%2Fexample.org%2Fnews%2Fa-b",
    );
    expect(href.linkedin).toBe(
      "https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Fexample.org%2Fnews%2Fa-b",
    );
    expect(href.email).toBe("mailto:?subject=Season%20%26%20squad&body=https%3A%2F%2Fexample.org%2Fnews%2Fa-b");
  });
});

describe("pageWindow", () => {
  it("shows every page when there are only a few", () => {
    expect(pageWindow(1, 1)).toEqual([1]);
    expect(pageWindow(1, 3)).toEqual([1, 2, 3]);
    expect(pageWindow(3, 5)).toEqual([1, 2, 3, 4, 5]);
  });

  it("keeps the first, last and neighbouring pages, with gaps between", () => {
    expect(pageWindow(1, 8)).toEqual([1, 2, "gap", 8]);
    expect(pageWindow(5, 10)).toEqual([1, "gap", 4, 5, 6, "gap", 10]);
    expect(pageWindow(10, 10)).toEqual([1, "gap", 9, 10]);
  });

  it("fills a gap of a single page with that page", () => {
    expect(pageWindow(4, 8)).toEqual([1, 2, 3, 4, 5, "gap", 8]);
  });
});
