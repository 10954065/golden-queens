import { sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { rateLimits } from "@/db/schema";

export interface RateLimitRule {
  /** Action name, e.g. "newsletter" — combined with the client key. */
  action: string;
  limit: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
}

/**
 * Fixed-window counter stored in Postgres, so limits hold across serverless
 * instances. One atomic upsert per call: a new window starts when the
 * previous one has expired.
 */
export async function consumeRateLimit(
  db: Database,
  rule: RateLimitRule,
  clientKey: string,
  now: Date = new Date(),
): Promise<RateLimitResult> {
  const key = `${rule.action}:${clientKey}`;
  const nowIso = now.toISOString();
  const windowEnd = new Date(now.getTime() + rule.windowMs);

  const [row] = await db
    .insert(rateLimits)
    .values({ key, hits: 1, resetAt: windowEnd })
    .onConflictDoUpdate({
      target: rateLimits.key,
      set: {
        hits: sql`CASE WHEN ${rateLimits.resetAt} <= ${nowIso}::timestamptz THEN 1 ELSE ${rateLimits.hits} + 1 END`,
        resetAt: sql`CASE WHEN ${rateLimits.resetAt} <= ${nowIso}::timestamptz THEN excluded.reset_at ELSE ${rateLimits.resetAt} END`,
      },
    })
    .returning({ hits: rateLimits.hits, resetAt: rateLimits.resetAt });

  if (!row) throw new Error(`Rate limit upsert returned no row for "${rule.action}"`);

  // A new window (first hit for a key, or a reset) is exactly when the table
  // can grow, so sweep expired counters then. Deleting an expired row never
  // changes a decision — consumeRateLimit already treats it as absent — and a
  // failed sweep must not fail the request it piggybacks on.
  if (row.hits === 1) {
    try {
      await db.delete(rateLimits).where(sql`${rateLimits.resetAt} <= ${nowIso}::timestamptz`);
    } catch (error) {
      console.error("[rate-limit] sweeping expired counters failed", error);
    }
  }

  return {
    allowed: row.hits <= rule.limit,
    remaining: Math.max(0, rule.limit - row.hits),
    resetAt: row.resetAt,
  };
}

/**
 * Removes expired counters and reports how many. `consumeRateLimit` already
 * sweeps whenever a new window starts; this is for scheduled or admin cleanup.
 */
export async function purgeExpiredRateLimits(db: Database, now: Date = new Date()): Promise<number> {
  const deleted = await db
    .delete(rateLimits)
    .where(sql`${rateLimits.resetAt} <= ${now.toISOString()}::timestamptz`)
    .returning({ key: rateLimits.key });
  return deleted.length;
}
