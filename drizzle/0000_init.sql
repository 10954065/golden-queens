CREATE TYPE "public"."application_status" AS ENUM('received', 'under_review', 'trial_invited', 'accepted', 'not_selected', 'withdrawn');--> statement-breakpoint
CREATE TYPE "public"."competition_kind" AS ENUM('league', 'cup', 'tournament', 'friendly');--> statement-breakpoint
CREATE TYPE "public"."content_status" AS ENUM('draft', 'published', 'archived');--> statement-breakpoint
CREATE TYPE "public"."enquiry_status" AS ENUM('new', 'in_progress', 'responded', 'closed');--> statement-breakpoint
CREATE TYPE "public"."fixture_event_kind" AS ENUM('goal', 'own_goal', 'penalty_goal', 'yellow_card', 'red_card', 'substitution', 'note');--> statement-breakpoint
CREATE TYPE "public"."fixture_status" AS ENUM('scheduled', 'live', 'completed', 'postponed', 'cancelled');--> statement-breakpoint
CREATE TYPE "public"."media_kind" AS ENUM('image', 'video');--> statement-breakpoint
CREATE TYPE "public"."player_position" AS ENUM('goalkeeper', 'defender', 'midfielder', 'forward');--> statement-breakpoint
CREATE TYPE "public"."squad_group" AS ENUM('first_team', 'development', 'academy');--> statement-breakpoint
CREATE TYPE "public"."staff_department" AS ENUM('coaching', 'goalkeeping', 'performance', 'medical', 'welfare', 'management', 'operations');--> statement-breakpoint
CREATE TYPE "public"."subscriber_status" AS ENUM('pending', 'confirmed', 'unsubscribed');--> statement-breakpoint
CREATE TYPE "public"."user_role" AS ENUM('super_admin', 'content_admin', 'editor');--> statement-breakpoint
CREATE TYPE "public"."venue_side" AS ENUM('home', 'away', 'neutral');--> statement-breakpoint
CREATE TABLE "sessions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" uuid NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"last_seen_at" timestamp with time zone DEFAULT now() NOT NULL,
	"user_agent" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "users" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"name" text NOT NULL,
	"password_hash" text NOT NULL,
	"role" "user_role" DEFAULT 'editor' NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"failed_login_count" integer DEFAULT 0 NOT NULL,
	"locked_until" timestamp with time zone,
	"last_login_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "users_email_lowercase_check" CHECK ("users"."email" = lower("users"."email")),
	CONSTRAINT "users_failed_login_count_check" CHECK ("users"."failed_login_count" >= 0)
);
--> statement-breakpoint
CREATE TABLE "galleries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"description" text,
	"event_date" date,
	"cover_id" uuid,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "galleries_published_at_check" CHECK ("galleries"."status" <> 'published' OR "galleries"."published_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "gallery_items" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"gallery_id" uuid NOT NULL,
	"media_id" uuid NOT NULL,
	"caption" text,
	"sort_order" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "media_assets" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"kind" "media_kind" NOT NULL,
	"storage_driver" text,
	"storage_key" text,
	"url" text,
	"mime_type" text,
	"byte_size" integer,
	"width" integer,
	"height" integer,
	"blur_data_url" text,
	"video_provider" text,
	"video_id" text,
	"alt_text" text DEFAULT '' NOT NULL,
	"caption" text,
	"credit" text,
	"usage_consent_confirmed" boolean DEFAULT false NOT NULL,
	"usage_consent_note" text,
	"uploaded_by" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "media_assets_dimensions_check" CHECK (("media_assets"."width" IS NULL OR "media_assets"."width" > 0) AND ("media_assets"."height" IS NULL OR "media_assets"."height" > 0) AND ("media_assets"."byte_size" IS NULL OR "media_assets"."byte_size" > 0)),
	CONSTRAINT "media_assets_source_check" CHECK (("media_assets"."kind" = 'image' AND "media_assets"."url" IS NOT NULL) OR ("media_assets"."kind" = 'video' AND "media_assets"."video_provider" IS NOT NULL AND "media_assets"."video_id" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "players" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"known_as" text,
	"shirt_number" integer,
	"position" "player_position" NOT NULL,
	"position_detail" text,
	"squad" "squad_group" DEFAULT 'first_team' NOT NULL,
	"preferred_foot" text,
	"nationality" text,
	"joined_on" date,
	"bio" text,
	"photo_id" uuid,
	"publication_consent" boolean DEFAULT false NOT NULL,
	"consent_given_by" text,
	"consent_recorded_at" timestamp with time zone,
	"consent_note" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "players_consent_check" CHECK ("players"."status" <> 'published' OR ("players"."publication_consent" AND "players"."consent_given_by" IS NOT NULL AND "players"."consent_recorded_at" IS NOT NULL)),
	CONSTRAINT "players_consent_by_check" CHECK ("players"."consent_given_by" IS NULL OR "players"."consent_given_by" IN ('player', 'guardian')),
	CONSTRAINT "players_published_at_check" CHECK ("players"."status" <> 'published' OR "players"."published_at" IS NOT NULL),
	CONSTRAINT "players_shirt_check" CHECK ("players"."shirt_number" IS NULL OR "players"."shirt_number" BETWEEN 1 AND 99),
	CONSTRAINT "players_foot_check" CHECK ("players"."preferred_foot" IS NULL OR "players"."preferred_foot" IN ('left', 'right', 'both'))
);
--> statement-breakpoint
CREATE TABLE "staff" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"role_title" text NOT NULL,
	"department" "staff_department" NOT NULL,
	"bio" text,
	"qualifications" text[] DEFAULT '{}'::text[] NOT NULL,
	"photo_id" uuid,
	"publication_consent" boolean DEFAULT false NOT NULL,
	"consent_recorded_at" timestamp with time zone,
	"consent_note" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"published_at" timestamp with time zone,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "staff_consent_check" CHECK ("staff"."status" <> 'published' OR ("staff"."publication_consent" AND "staff"."consent_recorded_at" IS NOT NULL)),
	CONSTRAINT "staff_published_at_check" CHECK ("staff"."status" <> 'published' OR "staff"."published_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "articles" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"title" text NOT NULL,
	"excerpt" text DEFAULT '' NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"category_id" uuid,
	"cover_id" uuid,
	"author_id" uuid,
	"byline_name" text,
	"is_featured" boolean DEFAULT false NOT NULL,
	"reading_minutes" integer,
	"seo_title" text,
	"seo_description" text,
	"status" "content_status" DEFAULT 'draft' NOT NULL,
	"published_at" timestamp with time zone,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "articles_published_at_check" CHECK ("articles"."status" <> 'published' OR "articles"."published_at" IS NOT NULL)
);
--> statement-breakpoint
CREATE TABLE "news_categories" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"description" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "competitions" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"slug" text NOT NULL,
	"name" text NOT NULL,
	"short_name" text,
	"kind" "competition_kind" DEFAULT 'league' NOT NULL,
	"season" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "fixture_events" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"fixture_id" uuid NOT NULL,
	"kind" "fixture_event_kind" NOT NULL,
	"minute" integer,
	"added_time" integer,
	"for_golden_queens" boolean DEFAULT true NOT NULL,
	"player_id" uuid,
	"related_player_id" uuid,
	"subject_name" text,
	"note" text,
	"sort_order" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fixture_events_minute_check" CHECK ("fixture_events"."minute" IS NULL OR "fixture_events"."minute" BETWEEN 0 AND 130),
	CONSTRAINT "fixture_events_added_time_check" CHECK ("fixture_events"."added_time" IS NULL OR "fixture_events"."added_time" >= 0)
);
--> statement-breakpoint
CREATE TABLE "fixtures" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"competition_id" uuid,
	"opponent_name" text NOT NULL,
	"opponent_short_name" text,
	"opponent_crest_id" uuid,
	"kickoff_at" timestamp with time zone NOT NULL,
	"kickoff_time_tbc" boolean DEFAULT false NOT NULL,
	"venue_name" text,
	"venue_side" "venue_side" DEFAULT 'home' NOT NULL,
	"status" "fixture_status" DEFAULT 'scheduled' NOT NULL,
	"status_note" text,
	"goals_for" integer,
	"goals_against" integer,
	"round" text,
	"ticket_info" text,
	"report_article_id" uuid,
	"publish_status" "content_status" DEFAULT 'draft' NOT NULL,
	"is_demo" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "fixtures_score_check" CHECK (("fixtures"."goals_for" IS NULL OR "fixtures"."goals_for" >= 0) AND ("fixtures"."goals_against" IS NULL OR "fixtures"."goals_against" >= 0)),
	CONSTRAINT "fixtures_completed_score_check" CHECK ("fixtures"."status" <> 'completed' OR ("fixtures"."goals_for" IS NOT NULL AND "fixtures"."goals_against" IS NOT NULL)),
	CONSTRAINT "fixtures_unplayed_score_check" CHECK ("fixtures"."status" IN ('live', 'completed') OR ("fixtures"."goals_for" IS NULL AND "fixtures"."goals_against" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "academy_applications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"status" "application_status" DEFAULT 'received' NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"date_of_birth" date NOT NULL,
	"phone" text NOT NULL,
	"email" text,
	"area" text NOT NULL,
	"preferred_position" "player_position",
	"current_club" text,
	"experience" text,
	"education_status" text,
	"about_player" text,
	"how_heard" text,
	"guardian_name" text,
	"guardian_relationship" text,
	"guardian_phone" text,
	"guardian_email" text,
	"consent_given_by" text NOT NULL,
	"consent_data_processing" boolean NOT NULL,
	"consent_safeguarding" boolean NOT NULL,
	"consent_photography" boolean DEFAULT false NOT NULL,
	"consented_at" timestamp with time zone NOT NULL,
	"admin_notes" text,
	"reviewed_by" uuid,
	"reviewed_at" timestamp with time zone,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "academy_applications_consent_check" CHECK ("academy_applications"."consent_data_processing" AND "academy_applications"."consent_safeguarding"),
	CONSTRAINT "academy_applications_consent_by_check" CHECK ("academy_applications"."consent_given_by" IN ('applicant', 'guardian')),
	CONSTRAINT "academy_applications_guardian_check" CHECK ("academy_applications"."consent_given_by" <> 'guardian' OR ("academy_applications"."guardian_name" IS NOT NULL AND "academy_applications"."guardian_phone" IS NOT NULL))
);
--> statement-breakpoint
CREATE TABLE "contact_messages" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"status" "enquiry_status" DEFAULT 'new' NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"phone" text,
	"topic" text NOT NULL,
	"subject" text NOT NULL,
	"message" text NOT NULL,
	"admin_notes" text,
	"handled_by" uuid,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "newsletter_subscribers" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"email" text NOT NULL,
	"first_name" text,
	"status" "subscriber_status" DEFAULT 'pending' NOT NULL,
	"confirm_token_hash" text,
	"confirm_token_expires_at" timestamp with time zone,
	"consented_at" timestamp with time zone NOT NULL,
	"confirmed_at" timestamp with time zone,
	"unsubscribed_at" timestamp with time zone,
	"source" text,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "newsletter_subscribers_email_lowercase_check" CHECK ("newsletter_subscribers"."email" = lower("newsletter_subscribers"."email")),
	CONSTRAINT "newsletter_subscribers_confirmed_check" CHECK ("newsletter_subscribers"."status" <> 'confirmed' OR "newsletter_subscribers"."confirmed_at" IS NOT NULL),
	CONSTRAINT "newsletter_subscribers_unsubscribed_check" CHECK ("newsletter_subscribers"."status" <> 'unsubscribed' OR "newsletter_subscribers"."unsubscribed_at" IS NOT NULL),
	CONSTRAINT "newsletter_subscribers_token_pair_check" CHECK (("newsletter_subscribers"."confirm_token_hash" IS NULL) = ("newsletter_subscribers"."confirm_token_expires_at" IS NULL))
);
--> statement-breakpoint
CREATE TABLE "partnership_enquiries" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"reference" text NOT NULL,
	"status" "enquiry_status" DEFAULT 'new' NOT NULL,
	"organisation" text NOT NULL,
	"contact_name" text NOT NULL,
	"role_title" text,
	"email" text NOT NULL,
	"phone" text,
	"website" text,
	"interests" text[] DEFAULT '{}'::text[] NOT NULL,
	"message" text NOT NULL,
	"admin_notes" text,
	"handled_by" uuid,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "audit_logs" (
	"id" bigint PRIMARY KEY GENERATED ALWAYS AS IDENTITY (sequence name "audit_logs_id_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1 CACHE 1),
	"actor_id" uuid,
	"actor_email" text,
	"action" text NOT NULL,
	"entity_type" text NOT NULL,
	"entity_id" text,
	"summary" text,
	"metadata" jsonb,
	"ip_hash" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "rate_limits" (
	"key" text PRIMARY KEY NOT NULL,
	"hits" integer DEFAULT 0 NOT NULL,
	"reset_at" timestamp with time zone NOT NULL,
	CONSTRAINT "rate_limits_hits_check" CHECK ("rate_limits"."hits" >= 0)
);
--> statement-breakpoint
CREATE TABLE "site_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" uuid,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "sessions" ADD CONSTRAINT "sessions_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "galleries" ADD CONSTRAINT "galleries_cover_id_media_assets_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_gallery_id_galleries_id_fk" FOREIGN KEY ("gallery_id") REFERENCES "public"."galleries"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "gallery_items" ADD CONSTRAINT "gallery_items_media_id_media_assets_id_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "media_assets" ADD CONSTRAINT "media_assets_uploaded_by_users_id_fk" FOREIGN KEY ("uploaded_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "players" ADD CONSTRAINT "players_photo_id_media_assets_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_photo_id_media_assets_id_fk" FOREIGN KEY ("photo_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_category_id_news_categories_id_fk" FOREIGN KEY ("category_id") REFERENCES "public"."news_categories"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_cover_id_media_assets_id_fk" FOREIGN KEY ("cover_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "articles" ADD CONSTRAINT "articles_author_id_users_id_fk" FOREIGN KEY ("author_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixture_events" ADD CONSTRAINT "fixture_events_fixture_id_fixtures_id_fk" FOREIGN KEY ("fixture_id") REFERENCES "public"."fixtures"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixture_events" ADD CONSTRAINT "fixture_events_player_id_players_id_fk" FOREIGN KEY ("player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixture_events" ADD CONSTRAINT "fixture_events_related_player_id_players_id_fk" FOREIGN KEY ("related_player_id") REFERENCES "public"."players"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixtures" ADD CONSTRAINT "fixtures_competition_id_competitions_id_fk" FOREIGN KEY ("competition_id") REFERENCES "public"."competitions"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixtures" ADD CONSTRAINT "fixtures_opponent_crest_id_media_assets_id_fk" FOREIGN KEY ("opponent_crest_id") REFERENCES "public"."media_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "fixtures" ADD CONSTRAINT "fixtures_report_article_id_articles_id_fk" FOREIGN KEY ("report_article_id") REFERENCES "public"."articles"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "academy_applications" ADD CONSTRAINT "academy_applications_reviewed_by_users_id_fk" FOREIGN KEY ("reviewed_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "contact_messages" ADD CONSTRAINT "contact_messages_handled_by_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "partnership_enquiries" ADD CONSTRAINT "partnership_enquiries_handled_by_users_id_fk" FOREIGN KEY ("handled_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_actor_id_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "site_settings" ADD CONSTRAINT "site_settings_updated_by_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "sessions_user_idx" ON "sessions" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "sessions_expires_idx" ON "sessions" USING btree ("expires_at");--> statement-breakpoint
CREATE UNIQUE INDEX "users_email_key" ON "users" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "galleries_slug_key" ON "galleries" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "galleries_status_idx" ON "galleries" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "galleries_cover_idx" ON "galleries" USING btree ("cover_id");--> statement-breakpoint
CREATE UNIQUE INDEX "gallery_items_gallery_media_key" ON "gallery_items" USING btree ("gallery_id","media_id");--> statement-breakpoint
CREATE INDEX "gallery_items_order_idx" ON "gallery_items" USING btree ("gallery_id","sort_order");--> statement-breakpoint
CREATE INDEX "gallery_items_media_idx" ON "gallery_items" USING btree ("media_id");--> statement-breakpoint
CREATE INDEX "media_assets_kind_idx" ON "media_assets" USING btree ("kind","created_at");--> statement-breakpoint
CREATE INDEX "media_assets_uploaded_by_idx" ON "media_assets" USING btree ("uploaded_by");--> statement-breakpoint
CREATE UNIQUE INDEX "players_slug_key" ON "players" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "players_listing_idx" ON "players" USING btree ("status","squad","position","sort_order");--> statement-breakpoint
CREATE INDEX "players_photo_idx" ON "players" USING btree ("photo_id");--> statement-breakpoint
CREATE UNIQUE INDEX "staff_slug_key" ON "staff" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "staff_listing_idx" ON "staff" USING btree ("status","department","sort_order");--> statement-breakpoint
CREATE INDEX "staff_photo_idx" ON "staff" USING btree ("photo_id");--> statement-breakpoint
CREATE UNIQUE INDEX "articles_slug_key" ON "articles" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "articles_listing_idx" ON "articles" USING btree ("status","published_at");--> statement-breakpoint
CREATE INDEX "articles_category_idx" ON "articles" USING btree ("category_id","status","published_at");--> statement-breakpoint
CREATE INDEX "articles_cover_idx" ON "articles" USING btree ("cover_id");--> statement-breakpoint
CREATE INDEX "articles_author_idx" ON "articles" USING btree ("author_id");--> statement-breakpoint
CREATE UNIQUE INDEX "news_categories_slug_key" ON "news_categories" USING btree ("slug");--> statement-breakpoint
CREATE UNIQUE INDEX "competitions_slug_key" ON "competitions" USING btree ("slug");--> statement-breakpoint
CREATE INDEX "fixture_events_fixture_idx" ON "fixture_events" USING btree ("fixture_id","minute","sort_order");--> statement-breakpoint
CREATE INDEX "fixture_events_player_idx" ON "fixture_events" USING btree ("player_id");--> statement-breakpoint
CREATE INDEX "fixture_events_related_player_idx" ON "fixture_events" USING btree ("related_player_id");--> statement-breakpoint
CREATE INDEX "fixtures_kickoff_idx" ON "fixtures" USING btree ("publish_status","kickoff_at");--> statement-breakpoint
CREATE INDEX "fixtures_status_idx" ON "fixtures" USING btree ("status","kickoff_at");--> statement-breakpoint
CREATE INDEX "fixtures_competition_idx" ON "fixtures" USING btree ("competition_id");--> statement-breakpoint
CREATE INDEX "fixtures_opponent_crest_idx" ON "fixtures" USING btree ("opponent_crest_id");--> statement-breakpoint
CREATE INDEX "fixtures_report_idx" ON "fixtures" USING btree ("report_article_id");--> statement-breakpoint
CREATE UNIQUE INDEX "academy_applications_reference_key" ON "academy_applications" USING btree ("reference");--> statement-breakpoint
CREATE INDEX "academy_applications_status_idx" ON "academy_applications" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "contact_messages_reference_key" ON "contact_messages" USING btree ("reference");--> statement-breakpoint
CREATE INDEX "contact_messages_status_idx" ON "contact_messages" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "newsletter_subscribers_email_key" ON "newsletter_subscribers" USING btree ("email");--> statement-breakpoint
CREATE UNIQUE INDEX "newsletter_subscribers_token_key" ON "newsletter_subscribers" USING btree ("confirm_token_hash") WHERE "newsletter_subscribers"."confirm_token_hash" IS NOT NULL;--> statement-breakpoint
CREATE INDEX "newsletter_subscribers_status_idx" ON "newsletter_subscribers" USING btree ("status","created_at");--> statement-breakpoint
CREATE UNIQUE INDEX "partnership_enquiries_reference_key" ON "partnership_enquiries" USING btree ("reference");--> statement-breakpoint
CREATE INDEX "partnership_enquiries_status_idx" ON "partnership_enquiries" USING btree ("status","created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_created_idx" ON "audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "audit_logs_entity_idx" ON "audit_logs" USING btree ("entity_type","entity_id");--> statement-breakpoint
CREATE INDEX "audit_logs_actor_idx" ON "audit_logs" USING btree ("actor_id","created_at");--> statement-breakpoint
CREATE INDEX "rate_limits_reset_idx" ON "rate_limits" USING btree ("reset_at");