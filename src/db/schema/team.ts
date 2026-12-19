import { sql } from "drizzle-orm";
import { boolean, check, date, index, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { id, isDemo, timestamps, tstz } from "./columns";
import { contentStatus, playerPosition, squadGroup, staffDepartment } from "./enums";
import { mediaAssets } from "./media";

/**
 * Public squad profiles. Deliberately holds no date of birth, contact
 * details or other private data: many players may be minors. A profile can
 * only be published once consent has been recorded — who gave it (the player
 * or a parent/guardian) and when — which is enforced by the database as well
 * as the admin UI.
 */
export const players = pgTable(
  "players",
  {
    id: id(),
    slug: text("slug").notNull(),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    knownAs: text("known_as"),
    shirtNumber: integer("shirt_number"),
    position: playerPosition("position").notNull(),
    positionDetail: text("position_detail"),
    squad: squadGroup("squad").notNull().default("first_team"),
    preferredFoot: text("preferred_foot"),
    nationality: text("nationality"),
    joinedOn: date("joined_on", { mode: "string" }),
    bio: text("bio"),
    photoId: uuid("photo_id").references(() => mediaAssets.id, { onDelete: "set null" }),
    publicationConsent: boolean("publication_consent").notNull().default(false),
    /** Who gave publication consent: the player, or a parent/guardian for a minor. */
    consentGivenBy: text("consent_given_by"),
    consentRecordedAt: tstz("consent_recorded_at"),
    consentNote: text("consent_note"),
    status: contentStatus("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    publishedAt: tstz("published_at"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("players_slug_key").on(t.slug),
    index("players_listing_idx").on(t.status, t.squad, t.position, t.sortOrder),
    index("players_photo_idx").on(t.photoId),
    check(
      "players_consent_check",
      sql`${t.status} <> 'published' OR (${t.publicationConsent} AND ${t.consentGivenBy} IS NOT NULL AND ${t.consentRecordedAt} IS NOT NULL)`,
    ),
    check(
      "players_consent_by_check",
      sql`${t.consentGivenBy} IS NULL OR ${t.consentGivenBy} IN ('player', 'guardian')`,
    ),
    check("players_published_at_check", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
    check("players_shirt_check", sql`${t.shirtNumber} IS NULL OR ${t.shirtNumber} BETWEEN 1 AND 99`),
    check(
      "players_foot_check",
      sql`${t.preferredFoot} IS NULL OR ${t.preferredFoot} IN ('left', 'right', 'both')`,
    ),
  ],
);

export const staff = pgTable(
  "staff",
  {
    id: id(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    roleTitle: text("role_title").notNull(),
    department: staffDepartment("department").notNull(),
    bio: text("bio"),
    qualifications: text("qualifications")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    photoId: uuid("photo_id").references(() => mediaAssets.id, { onDelete: "set null" }),
    publicationConsent: boolean("publication_consent").notNull().default(false),
    consentRecordedAt: tstz("consent_recorded_at"),
    consentNote: text("consent_note"),
    status: contentStatus("status").notNull().default("draft"),
    sortOrder: integer("sort_order").notNull().default(0),
    publishedAt: tstz("published_at"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("staff_slug_key").on(t.slug),
    index("staff_listing_idx").on(t.status, t.department, t.sortOrder),
    index("staff_photo_idx").on(t.photoId),
    check(
      "staff_consent_check",
      sql`${t.status} <> 'published' OR (${t.publicationConsent} AND ${t.consentRecordedAt} IS NOT NULL)`,
    ),
    check("staff_published_at_check", sql`${t.status} <> 'published' OR ${t.publishedAt} IS NOT NULL`),
  ],
);

export type Player = typeof players.$inferSelect;
export type NewPlayer = typeof players.$inferInsert;
export type StaffMember = typeof staff.$inferSelect;
export type NewStaffMember = typeof staff.$inferInsert;
