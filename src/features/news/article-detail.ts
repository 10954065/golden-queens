import { and, desc, eq, ne, sql, type SQL } from "drizzle-orm";
import type { Database } from "@/db/client";
import { articles, fixtures, mediaAssets, newsCategories } from "@/db/schema";
import { matchTitle } from "@/features/fixtures/presentation";
import { consentedImageOn, type PublicImage } from "@/features/media/public-image";
import {
  articleCardColumns,
  isLiveArticle,
  selectArticleCards,
  toArticleCard,
  type ArticleCard,
} from "./repository";

export interface ArticleCover extends PublicImage {
  caption: string | null;
  credit: string | null;
}

/** The published match an article reports on, for a link back to the match page. */
export interface ReportedMatch {
  slug: string;
  title: string;
  kickoffAt: Date;
}

export interface ArticleDetail extends Omit<ArticleCard, "cover"> {
  /** Markdown, rendered through the sanitising renderer in components/news/article-body.tsx. */
  body: string;
  seoTitle: string | null;
  seoDescription: string | null;
  updatedAt: Date;
  cover: ArticleCover | null;
  match: ReportedMatch | null;
}

async function findReportedMatch(db: Database, articleId: string): Promise<ReportedMatch | null> {
  const [row] = await db
    .select({
      slug: fixtures.slug,
      opponentName: fixtures.opponentName,
      venueSide: fixtures.venueSide,
      kickoffAt: fixtures.kickoffAt,
    })
    .from(fixtures)
    .where(and(eq(fixtures.reportArticleId, articleId), eq(fixtures.publishStatus, "published")))
    .orderBy(desc(fixtures.kickoffAt))
    .limit(1);
  return row ? { slug: row.slug, title: matchTitle(row), kickoffAt: row.kickoffAt } : null;
}

/** One live article by slug, or null for drafts, scheduled posts and unknown slugs. */
export async function findArticle(db: Database, slug: string, now: Date = new Date()): Promise<ArticleDetail | null> {
  const [row] = await db
    .select({
      ...articleCardColumns,
      body: articles.body,
      seoTitle: articles.seoTitle,
      seoDescription: articles.seoDescription,
      updatedAt: articles.updatedAt,
      coverCaption: mediaAssets.caption,
      coverCredit: mediaAssets.credit,
    })
    .from(articles)
    .leftJoin(newsCategories, eq(newsCategories.id, articles.categoryId))
    .leftJoin(mediaAssets, consentedImageOn(articles.coverId))
    .where(and(eq(articles.slug, slug), isLiveArticle(now)))
    .limit(1);
  const card = row ? toArticleCard(row) : null;
  if (!row || !card) return null;

  return {
    ...card,
    body: row.body,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    updatedAt: row.updatedAt,
    cover: card.cover ? { ...card.cover, caption: row.coverCaption, credit: row.coverCredit } : null,
    match: await findReportedMatch(db, card.id),
  };
}

export interface RelatedQuery {
  articleId: string;
  categorySlug: string | null;
  limit: number;
  now?: Date;
}

/** Further reading: the same category first, then the latest other articles. */
export async function listRelatedArticles(
  db: Database,
  { articleId, categorySlug, limit, now = new Date() }: RelatedQuery,
): Promise<ArticleCard[]> {
  const latest = desc(articles.publishedAt);
  return selectArticleCards(db, {
    where: and(isLiveArticle(now), ne(articles.id, articleId)) as SQL,
    orderBy: categorySlug ? [desc(sql`coalesce(${newsCategories.slug} = ${categorySlug}, false)`), latest] : [latest],
    limit,
  });
}
