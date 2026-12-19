import { sql } from "drizzle-orm";
import { boolean, check, index, integer, pgTable, text, uniqueIndex, uuid } from "drizzle-orm/pg-core";
import { SLUG_PATTERN } from "../../lib/slug";
import { id, isDemo, timestamps, tstz } from "./columns";
import { articles } from "./content";
import { competitionKind, contentStatus, fixtureEventKind, fixtureStatus, matchdayRole, venueSide } from "./enums";
import { mediaAssets } from "./media";
import { players } from "./team";

/** Fixture slugs that would shadow a fixed route under /fixtures. */
export const RESERVED_FIXTURE_SLUGS = ["results", "tables"] as const;

/** The slug pattern inlined as a literal: DDL cannot take bound parameters. */
const slugPattern = sql.raw(`'${SLUG_PATTERN}'`);

/**
 * A league, cup, tournament or series of friendlies, usually for one season.
 * Its table (`competition_standings`) is public only once `standingsStatus`
 * is published, together with the date the table was correct on.
 */
export const competitions = pgTable(
  "competitions",
  {
    id: id(),
    slug: text("slug").notNull(),
    name: text("name").notNull(),
    shortName: text("short_name"),
    kind: competitionKind("kind").notNull().default("league"),
    season: text("season"),
    standingsStatus: contentStatus("standings_status").notNull().default("draft"),
    standingsAsOf: tstz("standings_as_of"),
    /** Who supplied the table, for example the organising football association. */
    standingsSource: text("standings_source"),
    isDemo: isDemo(),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("competitions_slug_key").on(t.slug),
    check("competitions_slug_check", sql`${t.slug} ~ ${slugPattern}`),
    check(
      "competitions_standings_as_of_check",
      sql`${t.standingsStatus} <> 'published' OR ${t.standingsAsOf} IS NOT NULL`,
    ),
  ],
);

/**
 * One row of a competition table, entered exactly as the organiser supplied
 * it. Points are stored rather than computed because deductions and points
 * systems vary between competitions.
 */
export const competitionStandings = pgTable(
  "competition_standings",
  {
    id: id(),
    competitionId: uuid("competition_id")
      .notNull()
      .references(() => competitions.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
    teamName: text("team_name").notNull(),
    isGoldenQueens: boolean("is_golden_queens").notNull().default(false),
    played: integer("played").notNull().default(0),
    won: integer("won").notNull().default(0),
    drawn: integer("drawn").notNull().default(0),
    lost: integer("lost").notNull().default(0),
    goalsFor: integer("goals_for").notNull().default(0),
    goalsAgainst: integer("goals_against").notNull().default(0),
    points: integer("points").notNull().default(0),
    /** Shown under the table, for example "3 points deducted". */
    note: text("note"),
    ...timestamps,
  },
  (t) => [
    uniqueIndex("competition_standings_team_key").on(t.competitionId, t.teamName),
    uniqueIndex("competition_standings_club_key").on(t.competitionId).where(sql`${t.isGoldenQueens}`),
    index("competition_standings_position_idx").on(t.competitionId, t.position),
    check("competition_standings_position_check", sql`${t.position} >= 1`),
    check(
      "competition_standings_counts_check",
      sql`${t.played} >= 0 AND ${t.won} >= 0 AND ${t.drawn} >= 0 AND ${t.lost} >= 0 AND ${t.goalsFor} >= 0 AND ${t.goalsAgainst} >= 0`,
    ),
    check("competition_standings_played_check", sql`${t.won} + ${t.drawn} + ${t.lost} = ${t.played}`),
  ],
);

/**
 * One match. `status` covers the match itself (scheduled → live → completed,
 * or postponed / cancelled); `publishStatus` controls whether it is public.
 * `slug` is the match page URL (/fixtures/<slug>), for example
 * "2027-01-23-accra-ladies".
 */
export const fixtures = pgTable(
  "fixtures",
  {
    id: id(),
    slug: text("slug").notNull(),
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
    uniqueIndex("fixtures_slug_key").on(t.slug),
    check(
      "fixtures_slug_check",
      sql`${t.slug} ~ ${slugPattern} AND ${t.slug} NOT IN (${sql.raw(RESERVED_FIXTURE_SLUGS.map((slug) => `'${slug}'`).join(", "))})`,
    ),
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
 * Optional per-match detail (scorers, cards, substitutions).
 *
 * - `forGoldenQueens` says which side the event belongs to: the team the goal
 *   counts for (for an own goal, the team credited with it), or the team of
 *   the player booked or substituted.
 * - `playerId` links a Golden Queens player; `relatedPlayerId` is the
 *   provider of an assist, or the player replaced in a substitution.
 * - `subjectName` names an opponent player. Public pages show a Golden
 *   Queens name only through a linked, public player profile.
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
    // A club player is named only through a linked profile; a typed name is for opponents.
    check("fixture_events_subject_check", sql`${t.subjectName} IS NULL OR ${t.playerId} IS NULL`),
  ],
);

/**
 * The Golden Queens matchday squad: starters and substitutes. A member is
 * shown publicly only while their player profile is public.
 */
export const fixtureSquadMembers = pgTable(
  "fixture_squad_members",
  {
    id: id(),
    fixtureId: uuid("fixture_id")
      .notNull()
      .references(() => fixtures.id, { onDelete: "cascade" }),
    playerId: uuid("player_id")
      .notNull()
      .references(() => players.id, { onDelete: "cascade" }),
    role: matchdayRole("role").notNull().default("starter"),
    /** The number worn in this match, when it differs from the player's usual number. */
    shirtNumber: integer("shirt_number"),
    isCaptain: boolean("is_captain").notNull().default(false),
    sortOrder: integer("sort_order").notNull().default(0),
    createdAt: tstz("created_at").notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("fixture_squad_members_player_key").on(t.fixtureId, t.playerId),
    uniqueIndex("fixture_squad_members_captain_key").on(t.fixtureId).where(sql`${t.isCaptain}`),
    index("fixture_squad_members_player_idx").on(t.playerId),
    check(
      "fixture_squad_members_shirt_check",
      sql`${t.shirtNumber} IS NULL OR ${t.shirtNumber} BETWEEN 1 AND 99`,
    ),
  ],
);

export type Competition = typeof competitions.$inferSelect;
export type CompetitionStanding = typeof competitionStandings.$inferSelect;
export type Fixture = typeof fixtures.$inferSelect;
export type NewFixture = typeof fixtures.$inferInsert;
export type FixtureEvent = typeof fixtureEvents.$inferSelect;
export type FixtureSquadMember = typeof fixtureSquadMembers.$inferSelect;
