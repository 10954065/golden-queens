CREATE TABLE "club_milestones" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"year" integer NOT NULL,
	"month" integer,
	"title" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "club_milestones_year_check" CHECK ("club_milestones"."year" >= 2026),
	CONSTRAINT "club_milestones_month_check" CHECK ("club_milestones"."month" IS NULL OR "club_milestones"."month" BETWEEN 1 AND 12),
	CONSTRAINT "club_milestones_published_at_check" CHECK ("club_milestones"."status" <> 'published' OR "club_milestones"."published_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE INDEX "club_milestones_listing_idx" ON "club_milestones" USING btree ("status","year","month");