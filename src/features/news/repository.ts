import { and, desc, eq, lte } from "drizzle-orm";
import type { Database } from "@/db/client";
import { articles, mediaAssets, newsCategories } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export interface ArticleCard {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  publishedAt: Date;
  readingMinutes: number | null;
  bylineName: string | null;
  isFeatured: boolean;
  category: { slug: string; name: string } | null;
  cover: PublicImage | null;
  isDemo: boolean;
}

/**
 * Latest published articles. Scheduled posts (published_at in the future)
 * stay hidden until their time arrives.
 */
export async function listLatestArticles(db: Database, limit: number, now: Date = new Date()): Promise<ArticleCard[]> {
  const rows = await db
    .select({
      id: articles.id,
      slug: articles.slug,
      title: articles.title,
      excerpt: articles.excerpt,
      publishedAt: articles.publishedAt,
      readingMinutes: articles.readingMinutes,
      bylineName: articles.bylineName,
      isFeatured: articles.isFeatured,
      categorySlug: newsCategories.slug,
      categoryName: newsCategories.name,
      isDemo: articles.isDemo,
      ...publicImageColumns,
    })
    .from(articles)
    .leftJoin(newsCategories, eq(newsCategories.id, articles.categoryId))
    .leftJoin(mediaAssets, consentedImageOn(articles.coverId))
    .where(and(eq(articles.status, "published"), lte(articles.publishedAt, now)))
    .orderBy(desc(articles.publishedAt))
    .limit(limit);

  return rows.flatMap((row) =>
    row.publishedAt
      ? [
          {
            id: row.id,
            slug: row.slug,
            title: row.title,
            excerpt: row.excerpt,
            publishedAt: row.publishedAt,
            readingMinutes: row.readingMinutes,
            bylineName: row.bylineName,
            isFeatured: row.isFeatured,
            category:
              row.categorySlug && row.categoryName ? { slug: row.categorySlug, name: row.categoryName } : null,
            cover: toPublicImage(row),
            isDemo: row.isDemo,
          },
        ]
      : [],
  );
}
