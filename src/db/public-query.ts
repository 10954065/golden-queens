import "server-only";
import { getServerEnv } from "@/lib/env";
import { getDb, isDatabaseConfigured, type Database } from "./client";

export interface PublicQueryResult<T> {
  value: T;
  /** False when the query failed; callers should cache the fallback only briefly. */
  ok: boolean;
}

let reportedMissingDatabase = false;

/**
 * Runs a read for a public page. Without a database the fallback (an honest
 * empty state) is the correct, cacheable answer. If the database errors, the
 * failure is logged and the fallback returned so the page still renders; the
 * caller then shortens its cache lifetime so the outage is not cached.
 *
 * In production a missing DATABASE_URL is a misconfiguration, not a design
 * choice: it is logged once and treated like an outage, so the empty state is
 * cached only briefly and fixing the variable takes effect within seconds.
 */
export async function runPublicQuery<T>(
  label: string,
  fallback: T,
  run: (db: Database) => Promise<T>,
): Promise<PublicQueryResult<T>> {
  if (!isDatabaseConfigured()) {
    if (getServerEnv().NODE_ENV !== "production") return { value: fallback, ok: true };
    if (!reportedMissingDatabase) {
      reportedMissingDatabase = true;
      console.error("[db] DATABASE_URL is not set in production — public pages are showing empty states");
    }
    return { value: fallback, ok: false };
  }
  try {
    return { value: await run(getDb()), ok: true };
  } catch (error) {
    console.error(`[db] public query "${label}" failed`, error);
    return { value: fallback, ok: false };
  }
}
