/**
 * Applies pending SQL migrations from ./drizzle to DATABASE_URL.
 * Usage: npm run db:migrate   (also run as part of each production deploy)
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Pool } from "pg";
import { parseServerEnv, pickRequired } from "../src/lib/env-schema";
import { loadLocalEnv } from "./load-env";

const MIGRATION_LOCK = "golden-queens:migrations";

async function main(): Promise<void> {
  loadLocalEnv();
  const env = parseServerEnv(process.env);
  const connectionString = pickRequired(env, "DATABASE_URL", "running migrations");

  const pool = new Pool({ connectionString, max: 1 });
  const client = await pool.connect();
  try {
    // Serialise concurrent deploys: only one process migrates at a time.
    await client.query("SELECT pg_advisory_lock(hashtext($1))", [MIGRATION_LOCK]);
    await migrate(drizzle({ client }), { migrationsFolder: "drizzle" });
    console.log("✓ Database migrations applied.");
  } finally {
    // Best effort: the lock is session-scoped, so pool.end() below releases it
    // regardless; a failed unlock must not mask the migration's own error.
    await client.query("SELECT pg_advisory_unlock(hashtext($1))", [MIGRATION_LOCK]).catch(() => undefined);
    client.release();
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("✗ Migration failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
