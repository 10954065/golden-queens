-- A linked profile wins over a typed name, so existing rows never block the constraint.
UPDATE "fixture_events" SET "subject_name" = NULL WHERE "player_id" IS NOT NULL AND "subject_name" IS NOT NULL;--> statement-breakpoint
ALTER TABLE "fixture_events" ADD CONSTRAINT "fixture_events_subject_check" CHECK ("fixture_events"."subject_name" IS NULL OR "fixture_events"."player_id" IS NULL);