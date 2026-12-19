/**
 * Seeds structural reference data only — never players, results, sponsors or
 * other club facts. Safe to run repeatedly.
 * Usage: npm run db:seed
 */
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { NEWS_CATEGORIES } from "../src/content/news-categories";
import { newsCategories } from "../src/db/schema";
import { parseServerEnv, pickRequired } from "../src/lib/env-schema";
import { loadLocalEnv } from "./load-env";

async function main(): Promise<void> {
  loadLocalEnv();
  const env = parseServerEnv(process.env);
  const connectionString = pickRequired(env, "DATABASE_URL", "seeding the database");

  const pool = new Pool({ connectionString, max: 1 });
  try {
    const db = drizzle({ client: pool });
    const inserted = await db
      .insert(newsCategories)
      .values(NEWS_CATEGORIES.map((category, index) => ({ ...category, sortOrder: index })))
      .onConflictDoNothing({ target: newsCategories.slug })
      .returning({ slug: newsCategories.slug });

    console.log(`✓ News categories: ${inserted.length} added, ${NEWS_CATEGORIES.length - inserted.length} already present.`);
  } finally {
    await pool.end();
  }
}

main().catch((error: unknown) => {
  console.error("✗ Seeding failed:", error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
