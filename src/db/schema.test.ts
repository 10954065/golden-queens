import { eq, is } from "drizzle-orm";
import { getTableConfig, PgTable } from "drizzle-orm/pg-core";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { createTestDb, type TestDatabase } from "@/test/db";
import * as schema from "./schema";
import {
  academyApplications,
  articles,
  auditLogs,
  clubMilestones,
  competitionStandings,
  competitions,
  fixtureSquadMembers,
  fixtures,
  galleries,
  galleryItems,
  mediaAssets,
  newsCategories,
  newsletterSubscribers,
  players,
  rateLimits,
  siteSettings,
  staff,
  users,
} from "./schema";

/*
 * Runs the real SQL migrations against an in-memory Postgres and checks the
 * integrity rules the database itself enforces (defence in depth behind the
 * admin UI and server-side validation).
 */

let testDb: TestDatabase;

beforeAll(async () => {
  testDb = await createTestDb();
});

afterAll(async () => {
  await testDb.close();
});

/** Postgres wraps constraint failures; surface the underlying message. */
async function expectViolation(promise: Promise<unknown>, constraint: string) {
  const error = await promise.then(
    () => undefined,
    (reason: unknown) => reason,
  );
  expect(error, `expected a violation of ${constraint}`).toBeInstanceOf(Error);
  const messages = [String(error), String((error as { cause?: unknown }).cause ?? "")].join(" ");
  expect(messages).toContain(constraint);
}

const basePlayer = {
  firstName: "Demo",
  lastName: "Player",
  position: "midfielder" as const,
  isDemo: true,
};

describe("users", () => {
  it("defaults new accounts to the least-privileged role", async () => {
    const [user] = await testDb.db
      .insert(users)
      .values({ email: "editor@example.org", name: "Editor", passwordHash: "hash" })
      .returning();

    expect(user?.role).toBe("editor");
    expect(user?.isActive).toBe(true);
  });

  it("rejects duplicate email addresses", async () => {
    await expectViolation(
      testDb.db.insert(users).values({ email: "editor@example.org", name: "Copy", passwordHash: "hash" }),
      "users_email_key",
    );
  });

  it("rejects emails that were not normalised to lower case", async () => {
    await expectViolation(
      testDb.db.insert(users).values({ email: "Editor@Example.org", name: "Mixed", passwordHash: "hash" }),
      "users_email_lowercase_check",
    );
  });
});

describe("players", () => {
  it("allows a draft profile without publication consent", async () => {
    const [player] = await testDb.db
      .insert(players)
      .values({ ...basePlayer, slug: "draft-player" })
      .returning();

    expect(player?.status).toBe("draft");
    expect(player?.isDemo).toBe(true);
  });

  it("refuses to publish a profile without recorded consent", async () => {
    await expectViolation(
      testDb.db.insert(players).values({ ...basePlayer, slug: "no-consent", status: "published", publishedAt: new Date() }),
      "players_consent_check",
    );
  });

  it("refuses consent that does not record who gave it and when", async () => {
    await expectViolation(
      testDb.db.insert(players).values({
        ...basePlayer,
        slug: "flag-only",
        status: "published",
        publishedAt: new Date(),
        publicationConsent: true,
      }),
      "players_consent_check",
    );
  });

  it("publishes a profile once guardian consent is recorded", async () => {
    const [player] = await testDb.db
      .insert(players)
      .values({
        ...basePlayer,
        slug: "consented",
        status: "published",
        publishedAt: new Date(),
        publicationConsent: true,
        consentGivenBy: "guardian",
        consentRecordedAt: new Date(),
      })
      .returning();

    expect(player?.status).toBe("published");
  });

  it("only accepts URL-safe slugs", async () => {
    for (const slug of ["Upper-Case", "two  spaces", "trailing-", "double--hyphen", "under_score"]) {
      await expectViolation(testDb.db.insert(players).values({ ...basePlayer, slug }), "players_slug_check");
    }
  });

  it("reserves slugs that would shadow fixed /team routes", async () => {
    await expectViolation(testDb.db.insert(players).values({ ...basePlayer, slug: "staff" }), "players_slug_check");
  });

  it("stores the public profile sections as optional text", async () => {
    const [player] = await testDb.db
      .insert(players)
      .values({ ...basePlayer, slug: "profile-sections", footballBackground: "Started at school.", developmentFocus: null })
      .returning();
    expect(player).toMatchObject({ footballBackground: "Started at school.", developmentFocus: null });
  });

  it("rejects impossible shirt numbers", async () => {
    await expectViolation(
      testDb.db.insert(players).values({ ...basePlayer, slug: "shirt-100", shirtNumber: 100 }),
      "players_shirt_check",
    );
  });

  it("refreshes updated_at on update", async () => {
    const [before] = await testDb.db.select().from(players).where(eq(players.slug, "draft-player"));
    await new Promise((resolve) => setTimeout(resolve, 5));
    const [after] = await testDb.db
      .update(players)
      .set({ bio: "Updated" })
      .where(eq(players.slug, "draft-player"))
      .returning();

    expect(after!.updatedAt.getTime()).toBeGreaterThan(before!.updatedAt.getTime());
  });
});

describe("fixtures", () => {
  const baseFixture = { opponentName: "Opponent FC", kickoffAt: new Date("2026-09-12T15:00:00Z"), isDemo: true };

  it("supports postponed and cancelled matches without a score", async () => {
    const rows = await testDb.db
      .insert(fixtures)
      .values([
        { ...baseFixture, slug: "postponed-match", status: "postponed", statusNote: "Waterlogged pitch" },
        { ...baseFixture, slug: "cancelled-match", status: "cancelled" },
      ])
      .returning();

    expect(rows.map((row) => row.status)).toEqual(["postponed", "cancelled"]);
  });

  it("requires a full score before a match can be marked completed", async () => {
    await expectViolation(
      testDb.db.insert(fixtures).values({ ...baseFixture, slug: "half-score", status: "completed", goalsFor: 2 }),
      "fixtures_completed_score_check",
    );
  });

  it("refuses a score on a match that has not been played", async () => {
    await expectViolation(
      testDb.db.insert(fixtures).values({ ...baseFixture, slug: "unplayed-score", status: "scheduled", goalsFor: 1, goalsAgainst: 0 }),
      "fixtures_unplayed_score_check",
    );
  });

  it("rejects negative scores", async () => {
    await expectViolation(
      testDb.db.insert(fixtures).values({ ...baseFixture, slug: "negative-score", status: "completed", goalsFor: -1, goalsAgainst: 0 }),
      "fixtures_score_check",
    );
  });

  it("only accepts URL-safe slugs", async () => {
    await expectViolation(
      testDb.db.insert(fixtures).values({ ...baseFixture, slug: "Bad Slug" }),
      "fixtures_slug_check",
    );
  });

  it("reserves slugs that would shadow fixed /fixtures routes", async () => {
    for (const slug of ["results", "tables"]) {
      await expectViolation(testDb.db.insert(fixtures).values({ ...baseFixture, slug }), "fixtures_slug_check");
    }
  });

  it("gives every match a unique slug", async () => {
    await testDb.db.insert(fixtures).values({ ...baseFixture, slug: "2026-09-12-opponent-fc" });
    await expectViolation(
      testDb.db.insert(fixtures).values({ ...baseFixture, slug: "2026-09-12-opponent-fc" }),
      "fixtures_slug_key",
    );
  });
});

describe("competitions and tables", () => {
  async function insertCompetition(slug: string) {
    const [row] = await testDb.db
      .insert(competitions)
      .values({ slug, name: `Competition ${slug}`, isDemo: true })
      .returning({ id: competitions.id, standingsStatus: competitions.standingsStatus });
    if (!row) throw new Error("competition insert failed");
    return row;
  }

  const baseRow = { teamName: "Team A", position: 1, played: 3, won: 2, drawn: 1, lost: 0, points: 7 };

  it("keeps a new table as a draft", async () => {
    expect((await insertCompetition("draft-table")).standingsStatus).toBe("draft");
  });

  it("only accepts URL-safe competition slugs", async () => {
    await expectViolation(
      testDb.db.insert(competitions).values({ slug: "Regional League", name: "Regional League" }),
      "competitions_slug_check",
    );
  });

  it("requires the date a published table was correct on", async () => {
    await expectViolation(
      testDb.db.insert(competitions).values({ slug: "undated-table", name: "Undated", standingsStatus: "published" }),
      "competitions_standings_as_of_check",
    );
  });

  it("requires wins, draws and losses to add up to games played", async () => {
    const competition = await insertCompetition("sum-check");
    await expectViolation(
      testDb.db.insert(competitionStandings).values({ ...baseRow, competitionId: competition.id, played: 4 }),
      "competition_standings_played_check",
    );
  });

  it("rejects negative counts and positions below one", async () => {
    const competition = await insertCompetition("count-check");
    await expectViolation(
      testDb.db.insert(competitionStandings).values({ ...baseRow, competitionId: competition.id, goalsAgainst: -1 }),
      "competition_standings_counts_check",
    );
    await expectViolation(
      testDb.db.insert(competitionStandings).values({ ...baseRow, competitionId: competition.id, position: 0 }),
      "competition_standings_position_check",
    );
  });

  it("lists each team once and Golden Queens at most once per table", async () => {
    const competition = await insertCompetition("unique-check");
    await testDb.db
      .insert(competitionStandings)
      .values({ ...baseRow, competitionId: competition.id, teamName: "Golden Queens", isGoldenQueens: true });
    await expectViolation(
      testDb.db.insert(competitionStandings).values({ ...baseRow, competitionId: competition.id, teamName: "Golden Queens" }),
      "competition_standings_team_key",
    );
    await expectViolation(
      testDb.db
        .insert(competitionStandings)
        .values({ ...baseRow, competitionId: competition.id, teamName: "Golden Queens SC", isGoldenQueens: true }),
      "competition_standings_club_key",
    );
  });
});

describe("matchday squads", () => {
  async function setUp(slug: string) {
    const [fixture] = await testDb.db
      .insert(fixtures)
      .values({ slug, opponentName: "Opponent FC", kickoffAt: new Date("2026-09-12T15:00:00Z"), isDemo: true })
      .returning({ id: fixtures.id });
    const [first, second] = await testDb.db
      .insert(players)
      .values([
        { ...basePlayer, slug: `${slug}-first` },
        { ...basePlayer, slug: `${slug}-second` },
      ])
      .returning({ id: players.id });
    if (!fixture || !first || !second) throw new Error("set-up insert failed");
    return { fixtureId: fixture.id, first: first.id, second: second.id };
  }

  it("lists a player once per match and allows one captain", async () => {
    const { fixtureId, first, second } = await setUp("squad-unique");
    await testDb.db.insert(fixtureSquadMembers).values({ fixtureId, playerId: first, isCaptain: true });
    await expectViolation(
      testDb.db.insert(fixtureSquadMembers).values({ fixtureId, playerId: first, role: "substitute" }),
      "fixture_squad_members_player_key",
    );
    await expectViolation(
      testDb.db.insert(fixtureSquadMembers).values({ fixtureId, playerId: second, isCaptain: true }),
      "fixture_squad_members_captain_key",
    );
  });

  it("rejects impossible shirt numbers", async () => {
    const { fixtureId, first } = await setUp("squad-shirt");
    await expectViolation(
      testDb.db.insert(fixtureSquadMembers).values({ fixtureId, playerId: first, shirtNumber: 100 }),
      "fixture_squad_members_shirt_check",
    );
  });
});

describe("articles", () => {
  it("requires a publication date for published articles", async () => {
    await expectViolation(
      testDb.db.insert(articles).values({ slug: "no-date", title: "No date", status: "published" }),
      "articles_published_at_check",
    );
  });

  it("only accepts URL-safe slugs", async () => {
    for (const slug of ["Upper-Case", "two words", "trailing-", "double--hyphen"]) {
      await expectViolation(testDb.db.insert(articles).values({ slug, title: "Bad slug" }), "articles_slug_check");
    }
  });

  it("reserves slugs that would shadow fixed /news routes", async () => {
    for (const slug of ["page", "category"]) {
      await expectViolation(testDb.db.insert(articles).values({ slug, title: "Reserved" }), "articles_slug_check");
    }
  });
});

describe("news categories", () => {
  it("only accepts URL-safe slugs", async () => {
    await expectViolation(
      testDb.db.insert(newsCategories).values({ slug: "Club News", name: "Club News" }),
      "news_categories_slug_check",
    );
  });
});

describe("galleries", () => {
  it("only accepts URL-safe slugs", async () => {
    await expectViolation(
      testDb.db.insert(galleries).values({ slug: "Match Day!", title: "Bad slug" }),
      "galleries_slug_check",
    );
  });

  it("leaves the category unset until an editor chooses one", async () => {
    const [gallery] = await testDb.db.insert(galleries).values({ slug: "no-category", title: "No category" }).returning();
    expect(gallery?.category).toBeNull();
    const [training] = await testDb.db
      .insert(galleries)
      .values({ slug: "training-session", title: "Training", category: "training" })
      .returning();
    expect(training?.category).toBe("training");
  });
});

describe("staff", () => {
  const baseStaff = { name: "Demo Coach", roleTitle: "Head Coach", department: "coaching" as const, isDemo: true };

  it("only accepts URL-safe slugs", async () => {
    await expectViolation(testDb.db.insert(staff).values({ ...baseStaff, slug: "Head Coach" }), "staff_slug_check");
  });

  it("refuses to publish a profile without recorded consent", async () => {
    await expectViolation(
      testDb.db.insert(staff).values({ ...baseStaff, slug: "no-consent", status: "published", publishedAt: new Date() }),
      "staff_consent_check",
    );
  });

  it("defaults to no qualifications rather than invented ones", async () => {
    const [member] = await testDb.db.insert(staff).values({ ...baseStaff, slug: "demo-coach" }).returning();
    expect(member?.qualifications).toEqual([]);
  });
});

describe("club milestones", () => {
  it("rejects milestones dated before the club was founded", async () => {
    await expectViolation(
      testDb.db.insert(clubMilestones).values({ year: 2025, title: "Too early" }),
      "club_milestones_year_check",
    );
  });

  it("rejects impossible months", async () => {
    await expectViolation(
      testDb.db.insert(clubMilestones).values({ year: 2026, month: 13, title: "Bad month" }),
      "club_milestones_month_check",
    );
  });

  it("requires a publication date for published milestones", async () => {
    await expectViolation(
      testDb.db.insert(clubMilestones).values({ year: 2026, title: "No date", status: "published" }),
      "club_milestones_published_at_check",
    );
  });

  it("stores a year-only milestone as a draft by default", async () => {
    const [row] = await testDb.db.insert(clubMilestones).values({ year: 2026, title: "Year only" }).returning();
    expect(row).toMatchObject({ month: null, status: "draft", isDemo: false });
  });
});

describe("media assets", () => {
  it("requires a URL for images and a provider id for videos", async () => {
    await expectViolation(testDb.db.insert(mediaAssets).values({ kind: "image" }), "media_assets_source_check");
    await expectViolation(
      testDb.db.insert(mediaAssets).values({ kind: "video", videoProvider: "youtube" }),
      "media_assets_source_check",
    );
  });
});

describe("academy applications", () => {
  const baseApplication = {
    reference: "GQ-TEST-0001",
    firstName: "Test",
    lastName: "Applicant",
    dateOfBirth: "2011-04-02",
    phone: "+233000000000",
    area: "Accra",
    consentDataProcessing: true,
    consentSafeguarding: true,
    consentedAt: new Date(),
  };

  it("requires guardian details when a guardian gives consent", async () => {
    await expectViolation(
      testDb.db.insert(academyApplications).values({ ...baseApplication, consentGivenBy: "guardian" }),
      "academy_applications_guardian_check",
    );
  });

  it("requires the guardian's relationship to the player, not only a name and phone", async () => {
    await expectViolation(
      testDb.db.insert(academyApplications).values({
        ...baseApplication,
        consentGivenBy: "guardian",
        guardianName: "Test Guardian",
        guardianPhone: "0240000000",
      }),
      "academy_applications_guardian_check",
    );
  });

  it("requires data-processing and safeguarding consent", async () => {
    await expectViolation(
      testDb.db.insert(academyApplications).values({
        ...baseApplication,
        reference: "GQ-TEST-0002",
        dateOfBirth: "1999-04-02",
        consentGivenBy: "applicant",
        consentSafeguarding: false,
      }),
      "academy_applications_consent_check",
    );
  });

  it("does not let a player under 18 consent alone", async () => {
    await expectViolation(
      testDb.db.insert(academyApplications).values({
        ...baseApplication,
        reference: "GQ-TEST-0004",
        dateOfBirth: "2008-12-21",
        consentGivenBy: "applicant",
        consentedAt: new Date("2026-12-20T23:30:00Z"),
      }),
      "academy_applications_minor_consent_check",
    );
  });

  it("lets a player consent for herself from her 18th birthday", async () => {
    const [application] = await testDb.db
      .insert(academyApplications)
      .values({
        ...baseApplication,
        reference: "GQ-TEST-0005",
        dateOfBirth: "2008-12-20",
        consentGivenBy: "applicant",
        consentedAt: new Date("2026-12-20T00:10:00Z"),
      })
      .returning();

    expect(application?.consentGivenBy).toBe("applicant");
  });

  it("needs the player's own phone when she applies for herself", async () => {
    await expectViolation(
      testDb.db.insert(academyApplications).values({
        ...baseApplication,
        reference: "GQ-TEST-0006",
        dateOfBirth: "1999-04-02",
        phone: null,
        consentGivenBy: "applicant",
      }),
      "academy_applications_contact_check",
    );
  });

  it("keeps a minor's own phone optional when a guardian is the contact", async () => {
    const [application] = await testDb.db
      .insert(academyApplications)
      .values({
        ...baseApplication,
        reference: "GQ-TEST-0007",
        phone: null,
        experienceLevel: "new_to_football",
        consentGivenBy: "guardian",
        guardianName: "Test Guardian",
        guardianRelationship: "mother",
        guardianPhone: "+233000000002",
      })
      .returning();

    expect(application?.phone).toBeNull();
    expect(application?.experienceLevel).toBe("new_to_football");
  });

  it("stores a complete guardian-consented application as received", async () => {
    const [application] = await testDb.db
      .insert(academyApplications)
      .values({
        ...baseApplication,
        reference: "GQ-TEST-0003",
        consentGivenBy: "guardian",
        guardianName: "Test Guardian",
        guardianRelationship: "legal_guardian",
        guardianPhone: "+233000000001",
      })
      .returning();

    expect(application?.status).toBe("received");
  });
});

describe("newsletter subscribers", () => {
  it("prevents duplicate subscriptions for the same address", async () => {
    const subscriber = { email: "fan@example.org", consentedAt: new Date() };
    await testDb.db.insert(newsletterSubscribers).values(subscriber);

    await expectViolation(
      testDb.db.insert(newsletterSubscribers).values(subscriber),
      "newsletter_subscribers_email_key",
    );
  });

  it("rejects addresses that differ only by case", async () => {
    await expectViolation(
      testDb.db.insert(newsletterSubscribers).values({ email: "Fan@Example.org", consentedAt: new Date() }),
      "newsletter_subscribers_email_lowercase_check",
    );
  });

  it("requires a confirmation date for confirmed subscribers", async () => {
    await expectViolation(
      testDb.db
        .insert(newsletterSubscribers)
        .values({ email: "unconfirmed@example.org", status: "confirmed", consentedAt: new Date() }),
      "newsletter_subscribers_confirmed_check",
    );
  });

  it("stores a confirmation token only together with its expiry", async () => {
    await expectViolation(
      testDb.db
        .insert(newsletterSubscribers)
        .values({ email: "token@example.org", confirmTokenHash: "abc", consentedAt: new Date() }),
      "newsletter_subscribers_token_pair_check",
    );
  });
});

describe("audit log", () => {
  it("accepts new entries but rejects edits and deletions", async () => {
    const [entry] = await testDb.db
      .insert(auditLogs)
      .values({ action: "player.publish", entityType: "player", entityId: "x", summary: "Published" })
      .returning();

    await expectViolation(
      testDb.db.update(auditLogs).set({ summary: "Rewritten" }).where(eq(auditLogs.id, entry!.id)),
      "append-only",
    );
    await expectViolation(testDb.db.delete(auditLogs).where(eq(auditLogs.id, entry!.id)), "append-only");
  });

  it("still lets an admin account be deleted, detaching it from its history", async () => {
    const [admin] = await testDb.db
      .insert(users)
      .values({ email: "former-admin@example.org", name: "Former", passwordHash: "hash" })
      .returning();
    const [entry] = await testDb.db
      .insert(auditLogs)
      .values({ actorId: admin!.id, actorEmail: admin!.email, action: "login", entityType: "session" })
      .returning();

    await testDb.db.delete(users).where(eq(users.id, admin!.id));

    const [kept] = await testDb.db.select().from(auditLogs).where(eq(auditLogs.id, entry!.id));
    expect(kept?.actorId).toBeNull();
    expect(kept?.actorEmail).toBe("former-admin@example.org");
  });
});

describe("referential rules", () => {
  const foreignKeys = Object.values(schema as Record<string, unknown>)
    .filter((value): value is PgTable => is(value, PgTable))
    .flatMap((table) => {
      const config = getTableConfig(table);
      return config.foreignKeys.map((fk) => {
        const reference = fk.reference();
        return {
          link: `${config.name}.${reference.columns.map((column) => column.name).join(",")}`,
          target: getTableConfig(reference.foreignTable).name,
          onDelete: fk.onDelete,
        };
      });
    });

  it("only cascades deletes from a record to the rows that cannot exist without it", () => {
    const cascading = foreignKeys.filter((fk) => fk.onDelete === "cascade").map((fk) => fk.link);

    expect(cascading.sort()).toEqual([
      "competition_standings.competition_id",
      "fixture_events.fixture_id",
      "fixture_squad_members.fixture_id",
      "fixture_squad_members.player_id",
      "gallery_items.gallery_id",
      "gallery_items.media_id",
      "sessions.user_id",
    ]);
  });

  it("detaches content and submissions instead of deleting them when a referenced record goes", () => {
    const others = foreignKeys.filter((fk) => fk.onDelete !== "cascade");

    expect(others.length).toBeGreaterThan(10);
    for (const fk of others) expect(fk.onDelete, fk.link).toBe("set null");
  });

  it("keeps an article and a setting when the admin who wrote them is removed", async () => {
    const [author] = await testDb.db
      .insert(users)
      .values({ email: "leaver@example.org", name: "Leaver", passwordHash: "hash" })
      .returning();
    await testDb.db.insert(articles).values({ slug: "kept", title: "Kept", authorId: author!.id });
    await testDb.db.insert(siteSettings).values({ key: "contact", value: { phone: null }, updatedBy: author!.id });

    await testDb.db.delete(users).where(eq(users.id, author!.id));

    const [article] = await testDb.db.select().from(articles).where(eq(articles.slug, "kept"));
    const [setting] = await testDb.db.select().from(siteSettings).where(eq(siteSettings.key, "contact"));
    expect(article?.authorId).toBeNull();
    expect(setting?.updatedBy).toBeNull();
  });

  it("removes a gallery's items, but not the media library, when the gallery is deleted", async () => {
    const [media] = await testDb.db.insert(mediaAssets).values({ kind: "image", url: "/x.jpg" }).returning();
    const [gallery] = await testDb.db.insert(galleries).values({ slug: "g", title: "Gallery" }).returning();
    await testDb.db.insert(galleryItems).values({ galleryId: gallery!.id, mediaId: media!.id });

    await testDb.db.delete(galleries).where(eq(galleries.id, gallery!.id));

    expect(await testDb.db.select().from(galleryItems).where(eq(galleryItems.galleryId, gallery!.id))).toEqual([]);
    expect(await testDb.db.select().from(mediaAssets).where(eq(mediaAssets.id, media!.id))).toHaveLength(1);
  });
});

describe("rate limits", () => {
  it("stores counters keyed by action and client hash", async () => {
    const resetAt = new Date(Date.now() + 60_000);
    await testDb.db.insert(rateLimits).values({ key: "contact:abc", hits: 1, resetAt });
    const [row] = await testDb.db.select().from(rateLimits).where(eq(rateLimits.key, "contact:abc"));

    expect(row?.hits).toBe(1);
  });
});
