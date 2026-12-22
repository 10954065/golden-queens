import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { articles, fixtures, mediaAssets, newsCategories } from "@/db/schema";
import { createTestDb, type TestDatabase } from "@/test/db";
import { findArticle, listRelatedArticles } from "./article-detail";
import { countArticles, listArticles, listArticleSlugs, listNewsCategories } from "./repository";

/**
 * The public news read models. Guarantees: only published articles whose
 * publication time has arrived appear; covers appear only with confirmed
 * usage consent; a match link appears only for a published match.
 */

let testDb: TestDatabase;
const now = new Date("2026-12-18T12:00:00Z");
const days = (count: number) => new Date(now.getTime() + count * 24 * 60 * 60 * 1000);

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

beforeEach(async () => {
  await testDb.db.delete(fixtures);
  await testDb.db.delete(articles);
  await testDb.db.delete(newsCategories);
  await testDb.db.delete(mediaAssets);
});

async function insertCategories(): Promise<Record<string, string>> {
  const rows = await testDb.db
    .insert(newsCategories)
    .values([
      { slug: "club-news", name: "Club News", sortOrder: 1 },
      { slug: "match-reports", name: "Match Reports", sortOrder: 2 },
      { slug: "community", name: "Community", sortOrder: 3 },
    ])
    .returning({ id: newsCategories.id, slug: newsCategories.slug });
  return Object.fromEntries(rows.map((row) => [row.slug, row.id]));
}

type ArticleValues = Partial<typeof articles.$inferInsert> & { slug: string };

async function insertArticles(values: ArticleValues[]) {
  await testDb.db.insert(articles).values(
    values.map((value) => ({
      title: `Title ${value.slug}`,
      status: "published" as const,
      publishedAt: days(-1),
      ...value,
    })),
  );
}

async function insertImage(consented: boolean, extra: Partial<typeof mediaAssets.$inferInsert> = {}): Promise<string> {
  const [row] = await testDb.db
    .insert(mediaAssets)
    .values({ kind: "image", url: "/uploads/cover.jpg", altText: "Cover", usageConsentConfirmed: consented, ...extra })
    .returning({ id: mediaAssets.id });
  if (!row) throw new Error("image insert failed");
  return row.id;
}

const slugs = (list: { slug: string }[]) => list.map((item) => item.slug);

describe("listArticles", () => {
  it("lists published articles newest first and hides drafts, archived and scheduled posts", async () => {
    await insertArticles([
      { slug: "older", publishedAt: days(-10) },
      { slug: "newer", publishedAt: days(-2) },
      { slug: "draft", status: "draft", publishedAt: null },
      { slug: "archived", status: "archived", publishedAt: days(-3) },
      { slug: "scheduled", publishedAt: days(2) },
    ]);

    expect(slugs(await listArticles(testDb.db, { limit: 10, now }))).toEqual(["newer", "older"]);
    expect(await countArticles(testDb.db, { now })).toBe(2);
  });

  it("pages through the list with limit and offset", async () => {
    await insertArticles(Array.from({ length: 5 }, (_, i) => ({ slug: `story-${i}`, publishedAt: days(-1 - i) })));

    expect(slugs(await listArticles(testDb.db, { limit: 2, offset: 2, now }))).toEqual(["story-2", "story-3"]);
  });

  it("filters by category and by featured stories", async () => {
    const ids = await insertCategories();
    await insertArticles([
      { slug: "report", categoryId: ids["match-reports"], isFeatured: true },
      { slug: "club", categoryId: ids["club-news"] },
      { slug: "uncategorised", publishedAt: days(-5) },
    ]);

    const reports = await listArticles(testDb.db, { limit: 10, categorySlug: "match-reports", now });
    expect(slugs(reports)).toEqual(["report"]);
    expect(reports[0]?.category).toEqual({ slug: "match-reports", name: "Match Reports" });
    expect(await countArticles(testDb.db, { categorySlug: "match-reports", now })).toBe(1);
    expect(slugs(await listArticles(testDb.db, { limit: 10, featuredOnly: true, now }))).toEqual(["report"]);
  });

  it("returns a cover only when its usage consent is confirmed", async () => {
    const ok = await insertImage(true, { width: 1600, height: 900 });
    const blocked = await insertImage(false);
    await insertArticles([
      { slug: "with-cover", coverId: ok },
      { slug: "blocked-cover", coverId: blocked, publishedAt: days(-2) },
    ]);

    const [withCover, blockedCover] = await listArticles(testDb.db, { limit: 10, now });
    expect(withCover?.cover).toMatchObject({ url: "/uploads/cover.jpg", alt: "Cover", width: 1600, height: 900 });
    expect(blockedCover?.cover).toBeNull();
  });

  it("uses the editor's reading time, or estimates one from the body", async () => {
    await insertArticles([
      { slug: "set", readingMinutes: 6, body: "Short." },
      { slug: "estimated", body: Array.from({ length: 450 }, () => "word").join(" "), publishedAt: days(-2) },
      { slug: "empty", body: "", publishedAt: days(-3) },
    ]);

    const minutes = (await listArticles(testDb.db, { limit: 10, now })).map((card) => card.readingMinutes);
    expect(minutes).toEqual([6, 3, 1]);
  });
});

describe("listNewsCategories", () => {
  it("lists every category in order with its count of live articles", async () => {
    const ids = await insertCategories();
    await insertArticles([
      { slug: "a", categoryId: ids["match-reports"] },
      { slug: "b", categoryId: ids["match-reports"] },
      { slug: "c", categoryId: ids["match-reports"], publishedAt: days(3) },
      { slug: "d", categoryId: ids["club-news"], status: "draft", publishedAt: null },
    ]);

    const categories = await listNewsCategories(testDb.db, now);
    expect(categories.map(({ slug, articleCount }) => [slug, articleCount])).toEqual([
      ["club-news", 0],
      ["match-reports", 2],
      ["community", 0],
    ]);
  });
});

describe("listArticleSlugs", () => {
  it("returns only live article slugs", async () => {
    await insertArticles([{ slug: "live" }, { slug: "later", publishedAt: days(1) }, { slug: "draft", status: "draft", publishedAt: null }]);

    expect(await listArticleSlugs(testDb.db, now)).toEqual(["live"]);
  });
});

describe("findArticle", () => {
  it("returns the full article with its consented cover, caption and credit", async () => {
    const ids = await insertCategories();
    const cover = await insertImage(true, { caption: "Warm-up before kick-off", credit: "Club media" });
    await insertArticles([
      {
        slug: "full",
        title: "Full story",
        excerpt: "The short version.",
        body: "## Heading\n\nText.",
        bylineName: "Media Team",
        categoryId: ids["club-news"],
        coverId: cover,
        seoTitle: "SEO title",
        seoDescription: "SEO description",
      },
    ]);

    const article = await findArticle(testDb.db, "full", now);
    expect(article).toMatchObject({
      slug: "full",
      title: "Full story",
      excerpt: "The short version.",
      body: "## Heading\n\nText.",
      bylineName: "Media Team",
      seoTitle: "SEO title",
      seoDescription: "SEO description",
      category: { slug: "club-news", name: "Club News" },
      cover: { url: "/uploads/cover.jpg", caption: "Warm-up before kick-off", credit: "Club media" },
      match: null,
    });
    expect(article?.updatedAt).toBeInstanceOf(Date);
  });

  it("treats drafts, scheduled posts and unknown slugs as missing", async () => {
    await insertArticles([{ slug: "draft", status: "draft", publishedAt: null }, { slug: "later", publishedAt: days(1) }]);

    expect(await findArticle(testDb.db, "draft", now)).toBeNull();
    expect(await findArticle(testDb.db, "later", now)).toBeNull();
    expect(await findArticle(testDb.db, "nothing-here", now)).toBeNull();
  });

  it("drops a cover whose usage consent is not confirmed", async () => {
    const blocked = await insertImage(false, { caption: "Private" });
    await insertArticles([{ slug: "blocked", coverId: blocked }]);

    expect((await findArticle(testDb.db, "blocked", now))?.cover).toBeNull();
  });

  it("links a match report to its published match only", async () => {
    await insertArticles([{ slug: "report" }, { slug: "draft-match-report" }]);
    const rows = await testDb.db.select({ id: articles.id, slug: articles.slug }).from(articles);
    const idOf = (slug: string) => rows.find((row) => row.slug === slug)!.id;
    await testDb.db.insert(fixtures).values([
      {
        slug: "2026-12-12-accra-ladies",
        opponentName: "Accra Ladies",
        venueSide: "away",
        kickoffAt: days(-6),
        publishStatus: "published",
        reportArticleId: idOf("report"),
      },
      {
        slug: "2026-12-05-draft-match",
        opponentName: "Hidden FC",
        kickoffAt: days(-13),
        publishStatus: "draft",
        reportArticleId: idOf("draft-match-report"),
      },
    ]);

    expect((await findArticle(testDb.db, "report", now))?.match).toEqual({
      slug: "2026-12-12-accra-ladies",
      title: "Accra Ladies v Golden Queens",
      kickoffAt: days(-6),
    });
    expect((await findArticle(testDb.db, "draft-match-report", now))?.match).toBeNull();
  });
});

describe("listRelatedArticles", () => {
  it("prefers the same category, then the latest others, never the article itself", async () => {
    const ids = await insertCategories();
    await insertArticles([
      { slug: "current", categoryId: ids["match-reports"], publishedAt: days(-1) },
      { slug: "same-old", categoryId: ids["match-reports"], publishedAt: days(-20) },
      { slug: "other-new", categoryId: ids["club-news"], publishedAt: days(-2) },
      { slug: "uncategorised", publishedAt: days(-3) },
      { slug: "scheduled-same", categoryId: ids["match-reports"], publishedAt: days(2) },
    ]);
    const current = await findArticle(testDb.db, "current", now);

    const related = await listRelatedArticles(testDb.db, {
      articleId: current!.id,
      categorySlug: "match-reports",
      limit: 3,
      now,
    });
    expect(slugs(related)).toEqual(["same-old", "other-new", "uncategorised"]);
  });

  it("falls back to the latest articles when the article has no category", async () => {
    await insertArticles([{ slug: "current" }, { slug: "a", publishedAt: days(-2) }, { slug: "b", publishedAt: days(-3) }]);
    const current = await findArticle(testDb.db, "current", now);

    const related = await listRelatedArticles(testDb.db, { articleId: current!.id, categorySlug: null, limit: 1, now });
    expect(slugs(related)).toEqual(["a"]);
  });
});
