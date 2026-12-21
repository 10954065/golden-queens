-- Every existing row satisfies the contact check, because phone was NOT NULL until now. The minor consent
-- check and the stricter guardian check (which now also needs the guardian's relationship to the player)
-- have no safe automatic repair: a guardian or a relationship cannot be invented. A row that breaks either
-- stops this migration, and must be corrected or removed by the club first.
CREATE TYPE "public"."football_experience" AS ENUM('new_to_football', 'informal', 'school_team', 'club');--> statement-breakpoint
ALTER TABLE "academy_applications" DROP CONSTRAINT "academy_applications_guardian_check";--> statement-breakpoint
ALTER TABLE "academy_applications" ALTER COLUMN "phone" DROP NOT NULL;--> statement-breakpoint
ALTER TABLE "academy_applications" ADD COLUMN "experience_level" "football_experience";--> statement-breakpoint
ALTER TABLE "academy_applications" ADD CONSTRAINT "academy_applications_contact_check" CHECK ("academy_applications"."consent_given_by" = 'guardian' OR "academy_applications"."phone" IS NOT NULL);--> statement-breakpoint
ALTER TABLE "academy_applications" ADD CONSTRAINT "academy_applications_minor_consent_check" CHECK ("academy_applications"."consent_given_by" = 'guardian' OR "academy_applications"."date_of_birth" <= (("academy_applications"."consented_at" AT TIME ZONE 'UTC')::date - INTERVAL '18 years'));--> statement-breakpoint
ALTER TABLE "academy_applications" ADD CONSTRAINT "academy_applications_guardian_check" CHECK ("academy_applications"."consent_given_by" <> 'guardian' OR ("academy_applications"."guardian_name" IS NOT NULL AND "academy_applications"."guardian_relationship" IS NOT NULL AND "academy_applications"."guardian_phone" IS NOT NULL));