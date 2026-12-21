import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

// The env module caches per import and the client caches on globalThis (to
// survive hot reloads), so each test clears both and imports the module fresh.
async function loadClient() {
  await releaseCachedClient();
  vi.resetModules();
  return import("./client");
}

/** Ends the pool a previous test may have created, then forgets it. */
async function releaseCachedClient() {
  const cached = Reflect.get(globalThis, "__gqDb") as { $client?: { end: () => Promise<void> } } | undefined;
  await cached?.$client?.end();
  Reflect.deleteProperty(globalThis, "__gqDb");
}

describe("database client without configuration", () => {
  beforeEach(() => {
    vi.stubEnv("DATABASE_URL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reports that no database is configured", async () => {
    const { isDatabaseConfigured } = await loadClient();

    expect(isDatabaseConfigured()).toBe(false);
  });

  it("throws a descriptive error instead of connecting to nothing", async () => {
    const { getDb, DatabaseNotConfiguredError } = await loadClient();

    expect(() => getDb()).toThrowError(DatabaseNotConfiguredError);
    expect(() => getDb()).toThrowError(/DATABASE_URL is not set/);
  });
});

describe("database client with configuration", () => {
  afterEach(async () => {
    vi.unstubAllEnvs();
    await releaseCachedClient();
  });

  it("creates the client lazily and reuses it", async () => {
    vi.stubEnv("DATABASE_URL", "postgres://user:pass@127.0.0.1:1/never_connected");
    const { getDb, isDatabaseConfigured } = await loadClient();

    // Creating a pool does not open a connection, so this needs no running server.
    expect(isDatabaseConfigured()).toBe(true);
    expect(getDb()).toBe(getDb());
  });

  it("sends no startup parameter that a pooled connection string rejects", async () => {
    // Neon's default DATABASE_URL goes through PgBouncer, which refuses a
    // connection whose startup packet carries statement_timeout.
    vi.stubEnv("DATABASE_URL", "postgres://user:pass@127.0.0.1:1/never_connected");
    const { getDb } = await loadClient();

    const pool = Reflect.get(getDb(), "$client") as { options: Record<string, unknown> };

    expect(pool.options).not.toHaveProperty("statement_timeout");
    expect(pool.options.query_timeout).toBe(15_000);
  });
});
