import { describe, expect, it } from "vitest";
import { getSiteUrl } from "@/config/site";
import type { ArticleDetail } from "./article-detail";
import { newsArticleJsonLd } from "./structured-data";

const article: ArticleDetail = {
  id: "1",
  slug: "season-opener",
  title: "Season opener",
  excerpt: "The squad meets for the first session.",
  publishedAt: new Date("2026-12-10T09:00:00Z"),
  updatedAt: new Date("2026-12-11T10:30:00Z"),
  readingMinutes: 3,
  bylineName: "Ama Mensah",
  isFeatured: false,
  category: { slug: "club-news", name: "Club News" },
  cover: { url: "/uploads/cover.jpg", alt: "Cover", width: 1600, height: 900, blurDataUrl: null, caption: null, credit: null },
  body: "Text.",
  seoTitle: null,
  seoDescription: null,
  match: null,
  isDemo: false,
};

const site = getSiteUrl();
const absolute = (path: string) => new URL(path, site).toString();

describe("newsArticleJsonLd", () => {
  it("describes a published article with its dates, author, publisher, image and section", () => {
    expect(newsArticleJsonLd(article)).toEqual({
      "@context": "https://schema.org",
      "@type": "NewsArticle",
      headline: "Season opener",
      description: "The squad meets for the first session.",
      url: absolute("/news/season-opener"),
      mainEntityOfPage: absolute("/news/season-opener"),
      datePublished: "2026-12-10T09:00:00.000Z",
      dateModified: "2026-12-11T10:30:00.000Z",
      author: { "@type": "Person", name: "Ama Mensah" },
      publisher: {
        "@type": "Organization",
        name: "Golden Queens Sporting Club",
        url: absolute("/"),
        logo: { "@type": "ImageObject", url: absolute("/brand/crest.png") },
      },
      image: [absolute("/uploads/cover.jpg")],
      articleSection: "Club News",
    });
  });

  it("credits the club when there is no byline and leaves out what is missing", () => {
    const data = newsArticleJsonLd({ ...article, bylineName: null, cover: null, category: null, excerpt: "" });
    expect(data?.author).toEqual({ "@type": "Organization", name: "Golden Queens Sporting Club", url: absolute("/") });
    expect(data).not.toHaveProperty("image");
    expect(data).not.toHaveProperty("articleSection");
    expect(data).not.toHaveProperty("description");
  });

  it("prefers the SEO description and never dates a change before publication", () => {
    const data = newsArticleJsonLd({
      ...article,
      seoDescription: "Search summary.",
      updatedAt: new Date("2026-12-01T00:00:00Z"),
    });
    expect(data?.description).toBe("Search summary.");
    expect(data?.dateModified).toBe("2026-12-10T09:00:00.000Z");
  });

  it("gives demonstration articles no structured data", () => {
    expect(newsArticleJsonLd({ ...article, isDemo: true })).toBeNull();
  });
});
