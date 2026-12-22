import "server-only";
import { cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { cacheForClock } from "@/lib/cache-life";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { isValidSlug } from "@/lib/slug";
import { findArticle, listRelatedArticles, type ArticleDetail } from "./article-detail";
import { ARTICLES_PER_PAGE, pageOffset } from "./presentation";
import {
  countArticles,
  listArticles,
  listArticleSlugs,
  listLatestArticles,
  listNewsCategories,
  type ArticleCard,
  type NewsCategorySummary,
} from "./repository";

/*
 * Cached public reads for news. Every read depends on the clock, because a
 * scheduled article goes live at its publication time without an edit, so
 * results refresh at most every minute. Admin edits to articles or categories
 * must call updateTag(CACHE_TAGS.articles); cover changes CACHE_TAGS.media.
 */

export async function getLatestArticles(limit = 4): Promise<ArticleCard[]> {
  "use cache";
  cacheTag(CACHE_TAGS.articles, CACHE_TAGS.media);
  const result = await runPublicQuery("news.latest", [], (db) => listLatestArticles(db, limit));
  cacheForClock(result.ok);
  return result.value;
}

export interface NewsListing {
  articles: ArticleCard[];
  /** Live articles across all pages of this listing. */
  total: number;
  /** False when the database could not be read; the page says so instead of showing an empty list. */
  ok: boolean;
}

const EMPTY_LISTING = { articles: [], total: 0 };

/** One page of the news listing, optionally for one category. */
export async function getNewsListing(page: number, categorySlug?: string): Promise<NewsListing> {
  "use cache";
  cacheTag(CACHE_TAGS.articles, CACHE_TAGS.media);
  const result = await runPublicQuery("news.listing", EMPTY_LISTING, async (db) => {
    const now = new Date();
    const [articles, total] = await Promise.all([
      listArticles(db, { limit: ARTICLES_PER_PAGE, offset: pageOffset(page), categorySlug, now }),
      countArticles(db, { categorySlug, now }),
    ]);
    return { articles, total };
  });
  cacheForClock(result.ok);
  return { ...result.value, ok: result.ok };
}

/** Featured stories for the top of the news homepage, newest first. */
export async function getFeaturedArticles(limit = 3): Promise<ArticleCard[]> {
  "use cache";
  cacheTag(CACHE_TAGS.articles, CACHE_TAGS.media);
  const result = await runPublicQuery("news.featured", [], (db) => listArticles(db, { limit, featuredOnly: true }));
  cacheForClock(result.ok);
  return result.value;
}

export interface NewsCategoriesResult {
  categories: NewsCategorySummary[];
  ok: boolean;
}

export async function getNewsCategories(): Promise<NewsCategoriesResult> {
  "use cache";
  cacheTag(CACHE_TAGS.articles);
  const result = await runPublicQuery("news.categories", [], (db) => listNewsCategories(db));
  cacheForClock(result.ok);
  return { categories: result.value, ok: result.ok };
}

export async function getArticleSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CACHE_TAGS.articles);
  const result = await runPublicQuery("news.slugs", [], (db) => listArticleSlugs(db));
  cacheForClock(result.ok);
  return result.value;
}

export type ArticleLookup =
  | { status: "found"; article: ArticleDetail }
  | { status: "missing" }
  /** The database could not be read: show a temporary notice, never a 404. */
  | { status: "unavailable" };

export async function getArticle(slug: string): Promise<ArticleLookup> {
  "use cache";
  cacheTag(CACHE_TAGS.articles, CACHE_TAGS.media, CACHE_TAGS.fixtures);
  const result = await runPublicQuery<ArticleLookup>("news.article", { status: "unavailable" }, async (db) => {
    const article = await findArticle(db, slug);
    return article ? { status: "found", article } : { status: "missing" };
  });
  cacheForClock(result.ok);
  return result.value;
}

export async function getRelatedArticles(articleId: string, categorySlug: string | null, limit = 3): Promise<ArticleCard[]> {
  "use cache";
  cacheTag(CACHE_TAGS.articles, CACHE_TAGS.media);
  const result = await runPublicQuery("news.related", [], (db) =>
    listRelatedArticles(db, { articleId, categorySlug, limit }),
  );
  cacheForClock(result.ok);
  return result.value;
}

export type CategoryLookup =
  | { status: "found"; category: NewsCategorySummary; categories: NewsCategorySummary[] }
  | { status: "missing" }
  /** The database could not be read: show a temporary notice, never a 404. */
  | { status: "unavailable" };

/** One news category by slug, with the full list for the category navigation. */
export async function getNewsCategory(slug: string): Promise<CategoryLookup> {
  if (!isValidSlug(slug)) return { status: "missing" };
  const { categories, ok } = await getNewsCategories();
  if (!ok) return { status: "unavailable" };
  const category = categories.find((candidate) => candidate.slug === slug);
  return category ? { status: "found", category, categories } : { status: "missing" };
}
