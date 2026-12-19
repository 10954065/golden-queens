import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { id, isDemo, timestamps, tstz } from "./columns";
import { articles } from "./content";
import { competitionKind, contentStatus, fixtureEventKind, fixtureStatus, venueSide } from "./enums";
import { mediaAssets } from "./media";
import { players } from "./team";

export const competitions = pgTable(
  "competitions",
  {
    id: id(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    shortName: text("short_name"),
    kind: competitionKind("kind").notNull().default("league"),
    season: text("season"),
    ...timestamps,
  },
  (t) => [uniqueIndex("competitions_slug_key").on(t.slug)],
);

/**
 * One match. `status` covers the match itself (scheduled → live → completed,
 * or postponed / cancelled); `publishStatus` controls whether it is public.
 */
export const fixtures = pgTable(
  "fixtures",
  {
    id: id(),
    competitionId: uuid("competition_id").references(() => competitions.id, { onDelete: "set null" }),
    opponentName: text("opponent_name").notNull(),
    opponentShortName: text("opponent_short_name"),
    opponentCrestId: uuid("opponent_crest_id").references(() => mediaAssets.id, { onDelete: "set null" }),
    kickoffAt: tstz("kickoff_at").notNull(),
    kickoffTimeTbc: boolean("kickoff_time_tbc").notNull().default(false),
    venueName: text("venue_name"),
    venueSide: venueSide("venue_side").notNull().default("home"),
    status: fixtureStatus("status").notNull().default("scheduled"),
    statusNote: text("status_note"),
    goalsFor: integer("goals_for"),
    goalsAgainst: integer("goals_against"),
    round: text("round"),
    ticketInfo: text("ticket_info"),
    reportArticleId: uuid("report_article_id").references(() => articles.id, { onDelete: "set null" }),
    publishStatus: contentStatus("publish_status").notNull().default("draft"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    index("fixtures_kickoff_idx").on(t.publishStatus, t.kickoffAt),
    index("fixtures_status_idx").on(t.status, t.kickoffAt),
    index("fixtures_competition_idx").on(t.competitionId),
    index("fixtures_opponent_crest_idx").on(t.opponentCrestId),
    index("fixtures_report_idx").on(t.reportArticleId),
    check(
      "fixtures_score_check",
      sql`(${t.goalsFor} IS NULL OR ${t.goalsFor} >= 0) AND (${t.goalsAgainst} IS NULL OR ${t.goalsAgainst} >= 0)`,
    ),
    check(
      "fixtures_completed_score_check",
      sql`${t.status} <> 'completed' OR (${t.goalsFor} IS NOT NULL AND ${t.goalsAgainst} IS NOT NULL)`,
    ),
    check(
      "fixtures_unplayed_score_check",
      sql`${t.status} IN ('live', 'completed') OR (${t.goalsFor} IS NULL AND ${t.goalsAgainst} IS NULL)`,
    ),
  ],
);

/**
 * Optional per-match detail (scorers, cards, substitutions). `playerId` links
 * Golden Queens players; `subjectName` covers opponents or unlinked names.
 */
export const fixtureEvents = pgTable(
  "fixture_events",
  {
    id: id(),
    fixtureId: uuid("fixture_id")
      .notNull()
      .references(() => fixtures.id, { onDelete: "cascade" }),
    kind: fixtureEventKind("kind").notNull(),
    minute: integer("minute"),
    addedTime: integer("added_time"),
    forGoldenQueens: boolean("for_golden_queens").notNull().default(true),
    playerId: uuid("player_id").references(() => players.id, { onDelete: "set null" }),
    relatedPlayerId: uuid("related_player_id").references(() => players.id, { onDelete: "set null" }),
    subjectName: text("subject_name"),
    note: text("note"),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: tstz("created_at").notNull().defaultNow(),
  },
  (t) => [
    index("fixture_events_fixture_idx").on(t.fixtureId, t.minute, t.sortOrder),
    index("fixture_events_player_idx").on(t.playerId),
    index("fixture_events_related_player_idx").on(t.relatedPlayerId),
    check("fixture_events_minute_check", sql`${t.minute} IS NULL OR ${t.minute} BETWEEN 0 AND 130`),
    check("fixture_events_added_time_check", sql`${t.addedTime} IS NULL OR ${t.addedTime} >= 0`),
  ],
);

export type Competition = typeof competitions.$inferSelect;
export type Fixture = typeof fixtures.$inferSelect;
export type NewFixture = typeof fixtures.$inferInsert;
export type FixtureEvent = typeof fixtureEvents.$inferSelect;
