import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { id, isDemo, timestamps, tstz } from "./columns";
import { contentStatus } from "./enums";
import { mediaAssets } from "./media";

/** Club News, Match Reports, Announcements, Player Development, Community, Partnerships. */
export const newsCategories = pgTable(
  "news_categories",
  {
    id: id(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    description: text("description"),
    sortOrder: integer("sort_order").notNull().default(0),
    ...timestamps,
  },
  (t) => [uniqueIndex("news_categories_slug_key").on(t.slug)],
);

/** News articles. `body` is Markdown, rendered through a sanitising renderer. */
export const articles = pgTable(
  "articles",
  {
    id: id(),
    slug: text("slug").notNull(),
    title: text("title").notNull(),
    excerpt: text("excerpt").notNull().default(""),
    body: text("body").notNull().default(""),
    categoryId: uuid("category_id").references(() => newsCategories.id, { onDelete: "set null" }),
    coverId: uuid("cover_id").references(() => mediaAssets.id, { onDelete: "set null" }),
    authorId: uuid("author_id").references(() => users.id, { onDelete: "set null" }),
    bylineName: text("byline_name"),
    isFeatured: boolean("is_featured").notNull().default(false),
    readingMinutes: integer("reading_minutes"),
    seoTitle: text("seo_title"),
    seoDescription: text("seo_description"),
    status: contentStatus("status").notNull().default("draft"),
    publishedAt: tstz("published_at"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("articles_slug_key").on(t.slug),
    index("articles_listing_idx").on(t.status, t.publishedAt),
    index("articles_category_idx").on(t.categoryId, t.status, t.publishedAt),
    index("articles_cover_idx").on(t.coverId),
    index("articles_author_idx").on(t.authorId),
    check("articles_published_at_check", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
  ],
);

export type NewsCategory = typeof newsCategories.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
