-- Contact topics, partner types and partnership interests become enums, so the admin area can rely on them.
-- Nothing has written these tables before this release; the repairs below only make the migration safe for
-- any row added by hand: a topic or interest outside the new lists becomes 'other' or is dropped, and an
-- existing enquiry (which always named an organisation) is recorded as coming from an organisation.
CREATE TYPE "public"."contact_topic" AS ENUM('general', 'joining', 'partnership', 'media', 'press', 'other');--> statement-breakpoint
CREATE TYPE "public"."partner_type" AS ENUM('business', 'organisation', 'education', 'healthcare', 'individual', 'football');--> statement-breakpoint
CREATE TYPE "public"."partnership_interest" AS ENUM('club_sponsorship', 'player_development', 'education', 'health_welfare', 'kit_equipment', 'community', 'football', 'undecided');--> statement-breakpoint
UPDATE "contact_messages" SET "topic" = 'other' WHERE "topic" NOT IN ('general', 'joining', 'partnership', 'media', 'press', 'other');--> statement-breakpoint
ALTER TABLE "contact_messages" ALTER COLUMN "topic" SET DATA TYPE "public"."contact_topic" USING "topic"::"public"."contact_topic";--> statement-breakpoint
UPDATE "partnership_enquiries" SET "interests" = ARRAY(SELECT DISTINCT "interest" FROM unnest("interests") AS "interest" WHERE "interest" IN ('club_sponsorship', 'player_development', 'education', 'health_welfare', 'kit_equipment', 'community', 'football', 'undecided'));--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ALTER COLUMN "interests" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ALTER COLUMN "interests" SET DATA TYPE "public"."partnership_interest"[] USING "interests"::"public"."partnership_interest"[];--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ALTER COLUMN "interests" SET DEFAULT '{}'::"public"."partnership_interest"[];--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ADD COLUMN "partner_type" "partner_type";--> statement-breakpoint
UPDATE "partnership_enquiries" SET "partner_type" = 'organisation';--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ALTER COLUMN "partner_type" SET NOT NULL;--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ALTER COLUMN "organisation" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ADD CONSTRAINT "partnership_enquiries_organisation_check" CHECK ("partnership_enquiries"."partner_type" = 'individual' OR "partnership_enquiries"."organisation" IS NOT NULL);