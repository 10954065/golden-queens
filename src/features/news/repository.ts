import { and, asc, count, desc, eq, lte, sql, type SQL } from "drizzle-orm";
import type { Database } from "@/db/client";
import { articles, mediaAssets, newsCategories } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export interface ArticleCategory {
  slug: string;
  name: string;
}

export interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date;
  /** The editor's figure when set, otherwise estimated from the body at about 200 words a minute. */
  readingMinutes: number;
  bylineName: string | null;
  isFeatured: boolean;
  category: ArticleCategory | null;
  cover: PublicImage | null;
  isDemo: boolean;
}

/**
 * Reading time worked out by the database, so cards and the article page
 * always agree without loading every body for a listing.
 */
const readingMinutesSql = sql<number>`coalesce(${articles.readingMinutes}, greatest(1, ceil(coalesce(array_length(regexp_split_to_array(btrim(${articles.body}), '\\s+'), 1), 0) / 200.0))::int)`.mapWith(
  Number,
);

/** Columns behind an ArticleCard; queries must join categories and `consentedImageOn(articles.coverId)`. */
export const articleCardColumns = {
  id: articles.id,
  slug: articles.slug,
  title: articles.title,
  excerpt: articles.excerpt,
  publishedAt: articles.publishedAt,
  readingMinutes: readingMinutesSql,
  bylineName: articles.bylineName,
  isFeatured: articles.isFeatured,
  categorySlug: newsCategories.slug,
  categoryName: newsCategories.name,
  isDemo: articles.isDemo,
  ...publicImageColumns,
};

interface ArticleCardRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date | null;
  readingMinutes: number;
  bylineName: string | null;
  isFeatured: boolean;
  categorySlug: string | null;
  categoryName: string | null;
  isDemo: boolean;
  imageUrl: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageBlur: string | null;
}

/**
 * Published articles whose time has arrived. Scheduled posts (published_at
 * in the future) stay hidden until then.
 */
export function isLiveArticle(now: Date): SQL {
  return and(eq(articles.status, "published"), lte(articles.publishedAt, now)) as SQL;
}

export function toArticleCard(row: ArticleCardRow): ArticleCard | null {
  if (!row.publishedAt) return null;
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    publishedAt: row.publishedAt,
    readingMinutes: row.readingMinutes,
    bylineName: row.bylineName,
    isFeatured: row.isFeatured,
    category: row.categorySlug && row.categoryName ? { slug: row.categorySlug, name: row.categoryName } : null,
    cover: toPublicImage(row),
    isDemo: row.isDemo,
  };
}

interface CardQuery {
  where: SQL;
  orderBy: SQL[];
  limit: number;
  offset?: number;
}

export async function selectArticleCards(db: Database, { where, orderBy, limit, offset = 0 }: CardQuery): Promise<ArticleCard[]> {
  const rows = await db
    .select(articleCardColumns)
    .from(articles)
    .leftJoin(newsCategories, eq(newsCategories.id, articles.categoryId))
    .leftJoin(mediaAssets, consentedImageOn(articles.coverId))
    .where(where)
    .orderBy(...orderBy)
    .limit(limit)
    .offset(offset);
  return rows.flatMap((row) => toArticleCard(row) ?? []);
}

export interface ArticleFilter {
  categorySlug?: string;
  featuredOnly?: boolean;
  now?: Date;
}

function filterSql({ categorySlug, featuredOnly, now = new Date() }: ArticleFilter): SQL {
  return and(
    isLiveArticle(now),
    categorySlug ? eq(newsCategories.slug, categorySlug) : undefined,
    featuredOnly ? eq(articles.isFeatured, true) : undefined,
  ) as SQL;
}

/** One page of live articles, newest first. */
export async function listArticles(
  db: Database,
  { limit, offset, ...filter }: ArticleFilter & { limit: number; offset?: number },
): Promise<ArticleCard[]> {
  return selectArticleCards(db, {
    where: filterSql(filter),
    orderBy: [desc(articles.publishedAt), asc(articles.slug)],
    limit,
    offset,
  });
}

export async function countArticles(db: Database, filter: ArticleFilter = {}): Promise<number> {
  const [row] = await db
    .select({ value: count() })
    .from(articles)
    .leftJoin(newsCategories, eq(newsCategories.id, articles.categoryId))
    .where(filterSql(filter));
  return row?.value ?? 0;
}

/** Latest live articles, for the homepage. */
export async function listLatestArticles(db: Database, limit: number, now: Date = new Date()): Promise<ArticleCard[]> {
  return listArticles(db, { limit, now });
}

export interface NewsCategorySummary extends ArticleCategory {
  description: string | null;
  articleCount: number;
}

/** Every category in editorial order, with how many live articles it holds. */
export async function listNewsCategories(db: Database, now: Date = new Date()): Promise<NewsCategorySummary[]> {
  return db
    .select({
      slug: newsCategories.slug,
      name: newsCategories.name,
      description: newsCategories.description,
      articleCount: count(articles.id),
    })
    .from(newsCategories)
    .leftJoin(articles, and(eq(articles.categoryId, newsCategories.id), isLiveArticle(now)))
    .groupBy(newsCategories.id)
    .orderBy(asc(newsCategories.sortOrder), asc(newsCategories.name));
}

export async function listArticleSlugs(db: Database, now: Date = new Date()): Promise<string[]> {
  const rows = await db
    .select({ slug: articles.slug })
    .from(articles)
    .where(isLiveArticle(now))
    .orderBy(desc(articles.publishedAt));
  return rows.map((row) => row.slug);
}
