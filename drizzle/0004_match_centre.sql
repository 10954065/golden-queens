CREATE TYPE "public"."matchday_role" AS ENUM('starter', 'substitute');--> statement-breakpoint
CREATE TABLE "competition_standings" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"competition_id" uuid NOT NULL,
	"position" integer NOT NULL,
	"team_name" text NOT NULL,
	"is_golden_queens" boolean DEFAULT false NOT NULL,
	"played" integer DEFAULT 0 NOT NULL,
	"won" integer DEFAULT 0 NOT NULL,
	"drawn" integer DEFAULT 0 NOT NULL,
	"lost" integer DEFAULT 0 NOT NULL,
	"goals_for" integer DEFAULT 0 NOT NULL,
	"goals_against" integer DEFAULT 0 NOT NULL,
	"points" integer DEFAULT 0 NOT NULL,
	"note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "competition_standings_position_check" CHECK ("competition_standings"."position" >= 1),
	CONSTRAINT "competition_standings_counts_check" CHECK ("competition_standings"."played" >= 0 AND "competition_standings"."won" >= 0 AND "competition_standings"."drawn" >= 0 AND "competition_standings"."lost" >= 0 AND "competition_standings"."goals_for" >= 0 AND "competition_standings"."goals_against" >= 0),
	CONSTRAINT "competition_standings_played_check" CHECK ("competition_standings"."won" + "competition_standings"."drawn" + "competition_standings"."lost" = "competition_standings"."played")
);
--> statement-breakpoint
CREATE TABLE "fixture_squad_members" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"fixture_id" uuid NOT NULL,
	"player_id" uuid NOT NULL,
	"role" "matchday_role" DEFAULT 'starter' NOT NULL,
	"shirt_number" integer,
	"is_captain" boolean DEFAULT false NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fixture_squad_members_shirt_check" CHECK ("fixture_squad_members"."shirt_number" IS NULL OR "fixture_squad_members"."shirt_number" BETWEEN 1 AND 99)
);
--> statement-breakpoint
ALTER TABLE "competitions" ADD COLUMN "standings_status" "content_status" DEFAULT 'draft' NOT NULL;--> statement-breakpoint
ALTER TABLE "competitions" ADD COLUMN "standings_as_of" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "competitions" ADD COLUMN "standings_source" text;--> statement-breakpoint
ALTER TABLE "competitions" ADD COLUMN "is_demo" boolean DEFAULT false NOT NULL;--> statement-breakpoint
ALTER TABLE "fixtures" ADD COLUMN "slug" text;--> statement-breakpoint
-- Existing fixtures get a unique, pattern-safe slug from their id before the column becomes required.
UPDATE "fixtures" SET "slug" = 'match-' || replace("id"::text, '-', '') WHERE "slug" IS NULL;--> statement-breakpoint
ALTER TABLE "fixtures" ALTER COLUMN "slug" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "competition_standings" ADD CONSTRAINT "competition_standings_competition_id_competitions_id_fk" FOREIGN KEY ("competition_id") REFERENCES "public"."competitions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixture_squad_members" ADD CONSTRAINT "fixture_squad_members_fixture_id_fixtures_id_fk" FOREIGN KEY ("fixture_id") REFERENCES "public"."fixtures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixture_squad_members" ADD CONSTRAINT "fixture_squad_members_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE UNIQUE INDEX "competition_standings_team_key" ON "competition_standings" USING btree ("competition_id","team_name");--> statement-breakpoint
CREATE UNIQUE INDEX "competition_standings_club_key" ON "competition_standings" USING btree ("competition_id") WHERE "competition_standings"."is_golden_queens";--> statement-breakpoint
CREATE INDEX "competition_standings_position_idx" ON "competition_standings" USING btree ("competition_id","position");--> statement-breakpoint
CREATE UNIQUE INDEX "fixture_squad_members_player_key" ON "fixture_squad_members" USING btree ("fixture_id","player_id");--> statement-breakpoint
CREATE UNIQUE INDEX "fixture_squad_members_captain_key" ON "fixture_squad_members" USING btree ("fixture_id") WHERE "fixture_squad_members"."is_captain";--> statement-breakpoint
CREATE INDEX "fixture_squad_members_player_idx" ON "fixture_squad_members" USING btree ("player_id");--> statement-breakpoint
CREATE UNIQUE INDEX "fixtures_slug_key" ON "fixtures" USING btree ("slug");--> statement-breakpoint
-- Existing competitions with a slug outside the URL pattern get a safe one from their id first.
UPDATE "competitions" SET "slug" = 'competition-' || replace("id"::text, '-', '') WHERE "slug" !~ '^[a-z0-9]+(-[a-z0-9]+)*$';--> statement-breakpoint
ALTER TABLE "competitions" ADD CONSTRAINT "competitions_slug_check" CHECK ("competitions"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');--> statement-breakpoint
ALTER TABLE "competitions" ADD CONSTRAINT "competitions_standings_as_of_check" CHECK ("competitions"."standings_status" <> 'published' OR "competitions"."standings_as_of" IS NOT NULL);--> statement-breakpoint
ALTER TABLE "fixtures" ADD CONSTRAINT "fixtures_slug_check" CHECK ("fixtures"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND "fixtures"."slug" NOT IN ('results', 'tables'));