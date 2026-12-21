import "server-only";
import { drizzle } from "drizzle-orm/node-postgres";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { Pool } from "pg";
import { getServerEnv } from "@/lib/env";
import * as schema from "./schema";

/**
 * Driver-agnostic database type. Production uses node-postgres; tests use an
 * in-process PGlite instance with the same schema and migrations.
 */
export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not set. Copy .env.example to .env.local and start Postgres (see docs/DATABASE.md).");
    this.name = "DatabaseNotConfiguredError";
  }
}

const POOL_MAX_CONNECTIONS = 10;
const POOL_IDLE_TIMEOUT_MS = 30_000;
// Fail fast instead of hanging a request when Postgres is down or saturated.
const POOL_CONNECTION_TIMEOUT_MS = 5_000;
// Enforced by the client, not with statement_timeout: node-postgres sends that
// in the startup packet, and pooled connection strings (PgBouncer, as in Neon's
// default DATABASE_URL) refuse the connection when it is there.
const QUERY_TIMEOUT_MS = 15_000;

// Survive dev hot-reloads without leaking a new pool on every edit.
const globalForDb = globalThis as typeof globalThis & { __gqDb?: Database };

export function isDatabaseConfigured(): boolean {
  return Boolean(getServerEnv().DATABASE_URL);
}

export function getDb(): Database {
  if (globalForDb.__gqDb) return globalForDb.__gqDb;

  const connectionString = getServerEnv().DATABASE_URL;
  if (!connectionString) throw new DatabaseNotConfiguredError();

  const pool = new Pool({
    connectionString,
    max: POOL_MAX_CONNECTIONS,
    idleTimeoutMillis: POOL_IDLE_TIMEOUT_MS,
    connectionTimeoutMillis: POOL_CONNECTION_TIMEOUT_MS,
    query_timeout: QUERY_TIMEOUT_MS,
  });
  // An idle client erroring (e.g. the server restarting) must not crash the process.
  pool.on("error", (error) => {
    console.error("[db] idle Postgres client error", error);
  });

  const db = drizzle({ client: pool, schema });
  globalForDb.__gqDb = db;
  return db;
}
