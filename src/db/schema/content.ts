import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { SLUG_PATTERN } from "../../lib/slug";
import { users } from "./auth";
import { id, isDemo, timestamps, tstz } from "./columns";
import { contentStatus } from "./enums";
import { mediaAssets } from "./media";

/** Article slugs that would shadow a fixed route under /news. */
export const RESERVED_ARTICLE_SLUGS = ["page", "category"] as const;

/** The slug pattern inlined as a literal: DDL cannot take bound parameters. */
const slugPattern = sql.raw(`'${SLUG_PATTERN}'`);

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
  (t) => [
    uniqueIndex("news_categories_slug_key").on(t.slug),
    check("news_categories_slug_check", sql`${t.slug} ~ ${slugPattern}`),
  ],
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
    check(
      "articles_slug_check",
      sql`${t.slug} ~ ${slugPattern} AND ${t.slug} NOT IN (${sql.raw(RESERVED_ARTICLE_SLUGS.map((slug) => `'${slug}'`).join(", "))})`,
    ),
    index("articles_listing_idx").on(t.status, t.publishedAt),
    index("articles_category_idx").on(t.categoryId, t.status, t.publishedAt),
    index("articles_cover_idx").on(t.coverId),
    index("articles_author_idx").on(t.authorId),
    check("articles_published_at_check", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
  ],
);

/** The club was founded in 2026; no milestone can predate it. */
export const CLUB_FOUNDING_YEAR = 2026;

/**
 * Confirmed milestones for the editorial timeline on /club. The founding
 * itself comes from the official backstory and is built into the page; this
 * table holds later milestones, which the club publishes only once confirmed.
 * `month` is optional because many milestones are known only by year.
 */
export const clubMilestones = pgTable(
  "club_milestones",
  {
    id: id(),
    year: integer("year").notNull(),
    month: integer("month"),
    title: text("title").notNull(),
    summary: text("summary").notNull().default(""),
    sortOrder: integer("sort_order").notNull().default(0),
    status: contentStatus("status").notNull().default("draft"),
    publishedAt: tstz("published_at"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    index("club_milestones_listing_idx").on(t.status, t.year, t.month),
    // Inlined as a literal: DDL cannot take bound parameters.
    check("club_milestones_year_check", sql`${t.year} >= ${sql.raw(String(CLUB_FOUNDING_YEAR))}`),
    check("club_milestones_month_check", sql`${t.month} IS NULL OR ${t.month} BETWEEN 1 AND 12`),
    check("club_milestones_published_at_check", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
  ],
);

export type NewsCategory = typeof newsCategories.$inferSelect;
export type ClubMilestone = typeof clubMilestones.$inferSelect;
export type Article = typeof articles.$inferSelect;
export type NewArticle = typeof articles.$inferInsert;
