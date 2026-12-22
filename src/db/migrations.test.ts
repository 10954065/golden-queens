import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { afterAll, describe, expect, it } from "vitest";
import { NEWS_CATEGORIES } from "@/content/news-categories";
import { SLUG_PATTERN } from "@/lib/slug";

/*
 * Migrations that change existing tables must also work on a database that
 * already holds rows. These run the raw SQL files in order, with data in
 * place before the migration under test.
 */

const migrationsDir = new URL("../../drizzle/", import.meta.url);

function migrationSql(tag: string): string {
  return readFileSync(fileURLToPath(new URL(`${tag}.sql`, migrationsDir)), "utf8");
}

const client = new PGlite();

afterAll(async () => {
  await client.close();
});

describe("0004_match_centre", () => {
  it("gives existing fixtures a valid, unique slug before making it required", async () => {
    for (const tag of ["0000_init", "0001_audit_log_append_only", "0002_club_milestones", "0003_player_profile_details"]) {
      await client.exec(migrationSql(tag));
    }
    await client.exec(`
      INSERT INTO fixtures (opponent_name, kickoff_at, is_demo) VALUES
        ('First FC', '2026-09-12T15:00:00Z', true),
        ('Second FC', '2026-09-19T15:00:00Z', true);
      INSERT INTO competitions (slug, name) VALUES
        ('Women''s League 2026', 'Unsafe slug league'),
        ('valid-league', 'Valid slug league');
    `);

    await client.exec(migrationSql("0004_match_centre"));

    const { rows } = await client.query<{ slug: string }>("SELECT slug FROM fixtures ORDER BY kickoff_at");
    expect(rows).toHaveLength(2);
    for (const row of rows) expect(row.slug).toMatch(new RegExp(SLUG_PATTERN));
    expect(new Set(rows.map((row) => row.slug)).size).toBe(2);

    const { rows: columns } = await client.query<{ is_nullable: string }>(
      "SELECT is_nullable FROM information_schema.columns WHERE table_name = 'fixtures' AND column_name = 'slug'",
    );
    expect(columns[0]?.is_nullable).toBe("NO");

    const { rows: leagues } = await client.query<{ name: string; slug: string }>("SELECT name, slug FROM competitions ORDER BY name");
    for (const league of leagues) expect(league.slug).toMatch(new RegExp(SLUG_PATTERN));
    expect(leagues.find((league) => league.name === "Valid slug league")?.slug).toBe("valid-league");
  });
});

// Continues on the database migrated to 0004 by the test above.
describe("0005_event_subject_check", () => {
  it("drops a typed name where a profile is linked, then forbids both together", async () => {
    await client.exec(`
      INSERT INTO players (slug, first_name, last_name, position, is_demo) VALUES ('ama-mensah', 'Ama', 'Mensah', 'forward', true);
      INSERT INTO fixture_events (fixture_id, kind, player_id, subject_name)
        SELECT (SELECT id FROM fixtures ORDER BY kickoff_at LIMIT 1), 'goal', id, 'Typed Name' FROM players;
      INSERT INTO fixture_events (fixture_id, kind, for_golden_queens, subject_name)
        SELECT id, 'goal', false, 'Opponent Striker' FROM fixtures ORDER BY kickoff_at LIMIT 1;
    `);

    await client.exec(migrationSql("0005_event_subject_check"));

    const { rows } = await client.query<{ linked: boolean; subject_name: string | null }>(
      "SELECT player_id IS NOT NULL AS linked, subject_name FROM fixture_events ORDER BY linked DESC",
    );
    expect(rows).toEqual([
      { linked: true, subject_name: null },
      { linked: false, subject_name: "Opponent Striker" },
    ]);
    await expect(
      client.exec("UPDATE fixture_events SET subject_name = 'Typed Name' WHERE player_id IS NOT NULL"),
    ).rejects.toThrow(/fixture_events_subject_check/);
  });
});

// Continues on the database migrated to 0005 by the tests above.
describe("0006_application_guardian_rules", () => {
  it("keeps existing applications and then enforces guardian consent for minors", async () => {
    await client.exec(`
      INSERT INTO academy_applications
        (reference, first_name, last_name, date_of_birth, phone, area, consent_given_by,
         consent_data_processing, consent_safeguarding, consented_at)
      VALUES
        ('GQ-OLD-0001', 'Adult', 'Applicant', '1998-01-15', '+233000000010', 'Accra', 'applicant', true, true, '2026-11-01T10:00:00Z');
    `);

    await client.exec(migrationSql("0006_application_guardian_rules"));

    const { rows } = await client.query<{ reference: string; experience_level: string | null }>(
      "SELECT reference, experience_level FROM academy_applications",
    );
    expect(rows).toEqual([{ reference: "GQ-OLD-0001", experience_level: null }]);
    await expect(
      client.exec(`
        INSERT INTO academy_applications
          (reference, first_name, last_name, date_of_birth, phone, area, consent_given_by,
           consent_data_processing, consent_safeguarding, consented_at)
        VALUES ('GQ-NEW-0001', 'Young', 'Player', '2012-05-01', '+233000000011', 'Accra', 'applicant', true, true, now());
      `),
    ).rejects.toThrow(/academy_applications_minor_consent_check/);
  });
});

// Continues on the database migrated to 0006 by the tests above.
describe("0007_news_media", () => {
  it("repairs unsafe or reserved slugs, keeps valid ones, then enforces the pattern", async () => {
    await client.exec(`
      INSERT INTO news_categories (slug, name) VALUES ('club-news', 'Club News'), ('Match Reports', 'Match Reports');
      INSERT INTO news_categories (slug, name, description) VALUES
        ('announcements', 'Announcements', 'Official notices, trials and key dates.'),
        ('community', 'Community', 'The club''s work with families, schools and the local community.'),
        ('partnerships', 'Partnerships', 'Written by an editor.');
      INSERT INTO articles (slug, title) VALUES ('season-opener', 'Valid'), ('Big News!', 'Unsafe'), ('page', 'Reserved');
      INSERT INTO galleries (slug, title) VALUES ('training-day', 'Valid'), ('Open Day 2026', 'Unsafe');
    `);

    await client.exec(migrationSql("0007_news_media"));

    const pattern = new RegExp(SLUG_PATTERN);
    for (const table of ["news_categories", "articles", "galleries"]) {
      const { rows } = await client.query<{ slug: string }>(`SELECT slug FROM ${table}`);
      for (const row of rows) expect(row.slug).toMatch(pattern);
      expect(new Set(rows.map((row) => row.slug)).size).toBe(rows.length);
    }
    const { rows: kept } = await client.query<{ slug: string }>(
      "SELECT slug FROM articles WHERE title = 'Valid' UNION ALL SELECT slug FROM galleries WHERE title = 'Valid' UNION ALL SELECT slug FROM news_categories WHERE name = 'Club News'",
    );
    expect(kept.map((row) => row.slug).sort()).toEqual(["club-news", "season-opener", "training-day"]);
    const { rows: reserved } = await client.query<{ slug: string }>("SELECT slug FROM articles WHERE title = 'Reserved'");
    expect(reserved[0]?.slug).toMatch(/^article-[0-9a-f]{32}$/);

    await expect(client.exec("INSERT INTO articles (slug, title) VALUES ('category', 'Reserved')")).rejects.toThrow(
      /articles_slug_check/,
    );
    const { rows: categories } = await client.query<{ category: string | null }>("SELECT category FROM galleries");
    expect(categories.every((row) => row.category === null)).toBe(true);
  });

  it("rewords the seeded category descriptions but keeps one an editor has changed", async () => {
    const { rows } = await client.query<{ slug: string; description: string }>(
      "SELECT slug, description FROM news_categories WHERE slug IN ('announcements', 'community', 'partnerships') ORDER BY slug",
    );
    expect(rows).toEqual([
      { slug: "announcements", description: "Official notices and key dates." },
      { slug: "community", description: "Golden Queens with players' families, partners and the wider community." },
      { slug: "partnerships", description: "Written by an editor." },
    ]);
  });

  it("leaves the seed wording and the migration in step", () => {
    const sql = migrationSql("0007_news_media");
    for (const category of NEWS_CATEGORIES) {
      if (sql.includes(`"slug" = '${category.slug}'`)) expect(sql).toContain(`'${category.description.replaceAll("'", "''")}'`);
    }
  });
});
