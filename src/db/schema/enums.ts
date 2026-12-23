import { pgEnum } from "drizzle-orm/pg-core";

/** Admin roles. Permissions per role live in src/lib/auth/permissions.ts. */
export const userRole = pgEnum("user_role", ["super_admin", "content_admin", "editor"]);

/** Editorial lifecycle shared by every public content type. */
export const contentStatus = pgEnum("content_status", ["draft", "published", "archived"]);

export const playerPosition = pgEnum("player_position", ["goalkeeper", "defender", "midfielder", "forward"]);

export const squadGroup = pgEnum("squad_group", ["first_team", "development", "academy"]);

export const staffDepartment = pgEnum("staff_department", [
  "coaching",
  "goalkeeping",
  "performance",
  "medical",
  "welfare",
  "management",
  "operations",
]);

export const competitionKind = pgEnum("competition_kind", ["league", "cup", "tournament", "friendly"]);

export const fixtureStatus = pgEnum("fixture_status", ["scheduled", "live", "completed", "postponed", "cancelled"]);

export const venueSide = pgEnum("venue_side", ["home", "away", "neutral"]);

export const fixtureEventKind = pgEnum("fixture_event_kind", [
  "goal",
  "own_goal",
  "penalty_goal",
  "yellow_card",
  "red_card",
  "substitution",
  "note",
]);

/** A player's place in a matchday squad. */
export const matchdayRole = pgEnum("matchday_role", ["starter", "substitute"]);

export const mediaKind = pgEnum("media_kind", ["image", "video"]);

/** What a media gallery covers. Labels and descriptions live in src/content/gallery-categories.ts. */
export const galleryCategory = pgEnum("gallery_category", [
  "matches",
  "training",
  "team",
  "events",
  "community",
  "highlights",
]);

/** How much football an applicant has played, as chosen on the application form. */
export const footballExperience = pgEnum("football_experience", ["new_to_football", "informal", "school_team", "club"]);

export const applicationStatus = pgEnum("application_status", [
  "received",
  "under_review",
  "trial_invited",
  "accepted",
  "not_selected",
  "withdrawn",
]);

export const enquiryStatus = pgEnum("enquiry_status", ["new", "in_progress", "responded", "closed"]);

/** What a /contact message is about. Labels live in src/features/enquiries/options.ts. */
export const contactTopic = pgEnum("contact_topic", ["general", "joining", "partnership", "media", "press", "other"]);

/** Who is enquiring about a partnership: the kinds of partner the club welcomes. */
export const partnerType = pgEnum("partner_type", [
  "business",
  "organisation",
  "education",
  "healthcare",
  "individual",
  "football",
]);

/** The ways of working together a partnership enquiry can express interest in. */
export const partnershipInterest = pgEnum("partnership_interest", [
  "club_sponsorship",
  "player_development",
  "education",
  "health_welfare",
  "kit_equipment",
  "community",
  "football",
  "undecided",
]);

export const subscriberStatus = pgEnum("subscriber_status", ["pending", "confirmed", "unsubscribed"]);
