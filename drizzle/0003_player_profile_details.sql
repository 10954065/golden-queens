ALTER TABLE "players" ADD COLUMN "football_background" text;--> statement-breakpoint
ALTER TABLE "players" ADD COLUMN "development_focus" text;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_slug_check" CHECK ("players"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND "players"."slug" NOT IN ('staff'));--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_slug_check" CHECK ("staff"."slug" ~ '^[a-z0-9]+(-[a-z0-9]+)*$');