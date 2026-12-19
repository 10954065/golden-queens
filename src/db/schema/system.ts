import { sql } from "drizzle-orm";
import { bigint, check, index, integer, jsonb, pgTable, text, uuid } from "drizzle-orm/pg-core";
import { users } from "./auth";
import { tstz } from "./columns";

/**
 * Key/value site configuration editable in /admin (contact details, social
 * links, verified map coordinates, feature switches). Values are validated
 * with Zod on read and write (see src/lib/settings).
 */
export const siteSettings = pgTable("site_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: uuid("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: tstz("updated_at")
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
});

/**
 * Append-only record of every administrative change. A database trigger
 * (migration 0001) rejects UPDATE, DELETE and TRUNCATE; the only permitted
 * update is the foreign key clearing actor_id when an admin account is removed.
 */
export const auditLogs = pgTable(
  "audit_logs",
  {
    id: bigint("id", { mode: "number" }).primaryKey().generatedAlwaysAsIdentity(),
    actorId: uuid("actor_id").references(() => users.id, { onDelete: "set null" }),
    actorEmail: text("actor_email"),
    action: text("action").notNull(),
    entityType: text("entity_type").notNull(),
    entityId: text("entity_id"),
    summary: text("summary"),
    metadata: jsonb("metadata").$type<Record<string, unknown>>(),
    ipHash: text("ip_hash"),
    createdAt: tstz("created_at").notNull().defaultNow(),
  },
  (t) => [
    // A plain index scanned backwards serves ORDER BY created_at DESC.
    index("audit_logs_created_idx").on(t.createdAt),
    index("audit_logs_entity_idx").on(t.entityType, t.entityId),
    index("audit_logs_actor_idx").on(t.actorId, t.createdAt),
  ],
);

/** Fixed-window rate-limit counters keyed by action + hashed client identity. */
export const rateLimits = pgTable(
  "rate_limits",
  {
    key: text("key").primaryKey(),
    hits: integer("hits").notNull().default(0),
    resetAt: tstz("reset_at").notNull(),
  },
  (t) => [index("rate_limits_reset_idx").on(t.resetAt), check("rate_limits_hits_check", sql`${t.hits} >= 0`)],
);

export type SiteSetting = typeof siteSettings.$inferSelect;
export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
