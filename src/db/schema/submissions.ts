import { sql } from "drizzle-orm";
import { boolean, check, date, index, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { id, timestamps, tstz } from "./columns";
import { applicationStatus, enquiryStatus, playerPosition, subscriberStatus } from "./enums";

/*
 * Everything in this module is private personal data. None of it is ever
 * exposed through public pages or APIs; it is readable only inside /admin by
 * roles with the matching permission. Raw IP addresses are never stored —
 * only a keyed hash used for abuse throttling.
 */

/** Trial / academy applications submitted through /join. */
export const academyApplications = pgTable(
  "academy_applications",
  {
    id: id(),
    reference: text("reference").notNull(),
    status: applicationStatus("status").notNull().default("received"),
    firstName: text("first_name").notNull(),
    lastName: text("last_name").notNull(),
    dateOfBirth: date("date_of_birth", { mode: "string" }).notNull(),
    phone: text("phone").notNull(),
    email: text("email"),
    area: text("area").notNull(),
    preferredPosition: playerPosition("preferred_position"),
    currentClub: text("current_club"),
    experience: text("experience"),
    educationStatus: text("education_status"),
    aboutPlayer: text("about_player"),
    howHeard: text("how_heard"),
    guardianName: text("guardian_name"),
    guardianRelationship: text("guardian_relationship"),
    guardianPhone: text("guardian_phone"),
    guardianEmail: text("guardian_email"),
    consentGivenBy: text("consent_given_by").notNull(),
    consentDataProcessing: boolean("consent_data_processing").notNull(),
    consentSafeguarding: boolean("consent_safeguarding").notNull(),
    consentPhotography: boolean("consent_photography").notNull().default(false),
    consentedAt: tstz("consented_at").notNull(),
    adminNotes: text("admin_notes"),
    reviewedBy: uuid("reviewed_by").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: tstz("reviewed_at"),
    ipHash: text("ip_hash"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("academy_applications_reference_key").on(t.reference),
    index("academy_applications_status_idx").on(t.status, t.createdAt),
    check("academy_applications_consent_check", sql`${t.consentDataProcessing} AND ${t.consentSafeguarding}`),
    check("academy_applications_consent_by_check", sql`${t.consentGivenBy} IN ('applicant', 'guardian')`),
    check(
      "academy_applications_guardian_check",
      sql`${t.consentGivenBy} <> 'guardian' OR (${t.guardianName} IS NOT NULL AND ${t.guardianPhone} IS NOT NULL)`,
    ),
  ],
);

/** Partnership / sponsorship enquiries from /partnerships. */
export const partnershipEnquiries = pgTable(
  "partnership_enquiries",
  {
    id: id(),
    reference: text("reference").notNull(),
    status: enquiryStatus("status").notNull().default("new"),
    organisation: text("organisation").notNull(),
    contactName: text("contact_name").notNull(),
    roleTitle: text("role_title"),
    email: text("email").notNull(),
    phone: text("phone"),
    website: text("website"),
    interests: text("interests")
      .array()
      .notNull()
      .default(sql`'{}'::text[]`),
    message: text("message").notNull(),
    adminNotes: text("admin_notes"),
    handledBy: uuid("handled_by").references(() => users.id, { onDelete: "set null" }),
    ipHash: text("ip_hash"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("partnership_enquiries_reference_key").on(t.reference),
    index("partnership_enquiries_status_idx").on(t.status, t.createdAt),
  ],
);

/** General messages from /contact. */
export const contactMessages = pgTable(
  "contact_messages",
  {
    id: id(),
    reference: text("reference").notNull(),
    status: enquiryStatus("status").notNull().default("new"),
    name: text("name").notNull(),
    email: text("email").notNull(),
    phone: text("phone"),
    topic: text("topic").notNull(),
    subject: text("subject").notNull(),
    message: text("message").notNull(),
    adminNotes: text("admin_notes"),
    handledBy: uuid("handled_by").references(() => users.id, { onDelete: "set null" }),
    ipHash: text("ip_hash"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("contact_messages_reference_key").on(t.reference),
    index("contact_messages_status_idx").on(t.status, t.createdAt),
  ],
);

/**
 * Double opt-in newsletter list. Confirmation tokens are stored hashed;
 * unsubscribe links use a keyed HMAC of the subscriber id, so no
 * unsubscribe secret needs storing at all.
 */
export const newsletterSubscribers = pgTable(
  "newsletter_subscribers",
  {
    id: id(),
    email: text("email").notNull(),
    firstName: text("first_name"),
    status: subscriberStatus("status").notNull().default("pending"),
    confirmTokenHash: text("confirm_token_hash"),
    confirmTokenExpiresAt: tstz("confirm_token_expires_at"),
    consentedAt: tstz("consented_at").notNull(),
    confirmedAt: tstz("confirmed_at"),
    unsubscribedAt: tstz("unsubscribed_at"),
    source: text("source"),
    ipHash: text("ip_hash"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("newsletter_subscribers_email_key").on(t.email),
    uniqueIndex("newsletter_subscribers_token_key")
      .on(t.confirmTokenHash)
      .where(sql`${t.confirmTokenHash} IS NOT NULL`),
    index("newsletter_subscribers_status_idx").on(t.status, t.createdAt),
    check("newsletter_subscribers_email_lowercase_check", sql`${t.email} = lower(${t.email})`),
    check(
      "newsletter_subscribers_confirmed_check",
      sql`${t.status} <> 'confirmed' OR ${t.confirmedAt} IS NOT NULL`,
    ),
    check(
      "newsletter_subscribers_unsubscribed_check",
      sql`${t.status} <> 'unsubscribed' OR ${t.unsubscribedAt} IS NOT NULL`,
    ),
    check(
      "newsletter_subscribers_token_pair_check",
      sql`(${t.confirmTokenHash} IS NULL) = (${t.confirmTokenExpiresAt} IS NULL)`,
    ),
  ],
);

export type AcademyApplication = typeof academyApplications.$inferSelect;
export type NewAcademyApplication = typeof academyApplications.$inferInsert;
export type PartnershipEnquiry = typeof partnershipEnquiries.$inferSelect;
export type ContactMessage = typeof contactMessages.$inferSelect;
export type NewsletterSubscriber = typeof newsletterSubscribers.$inferSelect;
