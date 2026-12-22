CREATE TYPE "public"."gallery_category" AS ENUM('matches', 'training', 'team', 'events', 'community', 'highlights');--> statement-breakpoint
ALTER TABLE "galleries" ADD COLUMN "category" "gallery_category";--> statement-breakpoint
-- Existing rows with a slug outside the URL pattern (or one that would shadow /news/page or /news/category)
-- get a unique, pattern-safe slug from their id before the checks are added.
UPDATE "galleries" SET "slug" = 'gallery-' || replace("id"::text, '-', '') WHERE "slug" !~ '^[a-z0-9]+(-[a-z0-9]+)*$';--> statement-breakpoint
UPDATE "articles" SET "slug" = 'article-' || replace("id"::text, '-', '') WHERE "slug" !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR "slug" IN ('page', 'category');--> statement-breakpoint
UPDATE "news_categories" SET "slug" = 'category-' || replace("id"::text, '-', '') WHERE "slug" !~ '^[a-z0-9]+(-[a-z0-9]+)*$';--> statement-breakpoint
ALTER TABLE "galleries" ADD CONSTRAINT "galleries_slug_check" CHECK ("galleries"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_slug_check" CHECK ("articles"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND "articles"."slug" NOT IN ('page', 'category'));--> statement-breakpoint
ALTER TABLE "news_categories" ADD CONSTRAINT "news_categories_slug_check" CHECK ("news_categories"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');--> statement-breakpoint
-- Category descriptions are now shown on the site. Reword the seeded text that implied unconfirmed
-- activity (school work, trials, existing supporters); a description an editor has changed is left alone.
UPDATE "news_categories" SET "description" = 'Official notices and key dates.' WHERE "slug" = 'announcements' AND "description" = 'Official notices, trials and key dates.';--> statement-breakpoint
UPDATE "news_categories" SET "description" = 'Golden Queens with players'' families, partners and the wider community.' WHERE "slug" = 'community' AND "description" = 'The club''s work with families, schools and the local community.';--> statement-breakpoint
UPDATE "news_categories" SET "description" = 'News about partnerships with the club.' WHERE "slug" = 'partnerships' AND "description" = 'News about organisations supporting the club.';
