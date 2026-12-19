import { and, asc, count, eq, inArray, lte, sql, type SQL } from "drizzle-orm";
import type { Database } from "@/db/client";
import { fixtureEvents, fixtures, mediaAssets, players } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export type PlayerPosition = (typeof players.position.enumValues)[number];
export type SquadGroup = (typeof players.squad.enumValues)[number];

/** Upper bound for public squad reads; a club squad is far smaller. */
export const MAX_SQUAD_PLAYERS = 200;

/** Public squad card. Deliberately excludes bio, nationality and consent records. */
export interface PlayerCard {
  id: string;
  slug: string;
  displayName: string;
  shirtNumber: number | null;
  position: PlayerPosition;
  positionDetail: string | null;
  squad: SquadGroup;
  photo: PublicImage | null;
  isDemo: boolean;
}

/** Everything a published profile page may show. Never consent records or private data. */
export interface PlayerProfile extends PlayerCard {
  firstName: string;
  lastName: string;
  preferredFoot: string | null;
  nationality: string | null;
  /** ISO date (YYYY-MM-DD) the player joined the club. */
  joinedOn: string | null;
  bio: string | null;
  footballBackground: string | null;
  developmentFocus: string | null;
}

/** Counted only from events the club has recorded in completed, published matches. */
export interface PlayerMatchStats {
  goals: number;
  yellowCards: number;
  redCards: number;
}

export function playerDisplayName(player: { firstName: string; lastName: string; knownAs: string | null }): string {
  return player.knownAs?.trim() || `${player.firstName} ${player.lastName}`;
}

/** First team first, then the club's chosen order. */
const squadOrder = sql`CASE ${players.squad} WHEN 'first_team' THEN 0 WHEN 'development' THEN 1 ELSE 2 END`;

/**
 * Published, consented and already due. Consent is checked here as well as by
 * the database constraint, so a query change can never expose a profile
 * without it. Match pages use the same rule before naming a player.
 */
export function isPublicPlayer(now: Date): SQL {
  return and(
    eq(players.status, "published"),
    eq(players.publicationConsent, true),
    lte(players.publishedAt, now),
  ) as SQL;
}

const cardColumns = {
  id: players.id,
  slug: players.slug,
  firstName: players.firstName,
  lastName: players.lastName,
  knownAs: players.knownAs,
  shirtNumber: players.shirtNumber,
  position: players.position,
  positionDetail: players.positionDetail,
  squad: players.squad,
  isDemo: players.isDemo,
  ...publicImageColumns,
};

type CardRow = {
  id: string;
  slug: string;
  firstName: string;
  lastName: string;
  knownAs: string | null;
  shirtNumber: number | null;
  position: PlayerPosition;
  positionDetail: string | null;
  squad: SquadGroup;
  isDemo: boolean;
  imageUrl: string | null;
  imageAlt: string | null;
  imageWidth: number | null;
  imageHeight: number | null;
  imageBlur: string | null;
};

function toCard(row: CardRow): PlayerCard {
  return {
    id: row.id,
    slug: row.slug,
    displayName: playerDisplayName(row),
    shirtNumber: row.shirtNumber,
    position: row.position,
    positionDetail: row.positionDetail,
    squad: row.squad,
    photo: toPublicImage(row),
    isDemo: row.isDemo,
  };
}

/** The public squad in display order. Photos appear only with confirmed usage consent. */
export async function listSquadPlayers(
  db: Database,
  { now = new Date(), limit = MAX_SQUAD_PLAYERS }: { now?: Date; limit?: number } = {},
): Promise<PlayerCard[]> {
  const rows = await db
    .select(cardColumns)
    .from(players)
    .leftJoin(mediaAssets, consentedImageOn(players.photoId))
    .where(isPublicPlayer(now))
    .orderBy(squadOrder, asc(players.sortOrder), asc(players.lastName), asc(players.firstName))
    .limit(Math.min(limit, MAX_SQUAD_PLAYERS));
  return rows.map(toCard);
}

/** The homepage spotlight: the first few players of the public squad. */
export function listSpotlightPlayers(db: Database, limit: number, now: Date = new Date()): Promise<PlayerCard[]> {
  return listSquadPlayers(db, { now, limit });
}

/** Slugs of every public profile, for prerendering. */
export async function listPlayerSlugs(db: Database, now: Date = new Date()): Promise<string[]> {
  const rows = await db
    .select({ slug: players.slug })
    .from(players)
    .where(isPublicPlayer(now))
    .orderBy(squadOrder, asc(players.sortOrder), asc(players.lastName))
    .limit(MAX_SQUAD_PLAYERS);
  return rows.map((row) => row.slug);
}

/** A public profile by slug, or null when it is missing, unpublished, unconsented or scheduled. */
export async function findPlayerProfile(
  db: Database,
  slug: string,
  now: Date = new Date(),
): Promise<PlayerProfile | null> {
  const [row] = await db
    .select({
      ...cardColumns,
      preferredFoot: players.preferredFoot,
      nationality: players.nationality,
      joinedOn: players.joinedOn,
      bio: players.bio,
      footballBackground: players.footballBackground,
      developmentFocus: players.developmentFocus,
    })
    .from(players)
    .leftJoin(mediaAssets, consentedImageOn(players.photoId))
    .where(and(eq(players.slug, slug), isPublicPlayer(now)))
    .limit(1);
  if (!row) return null;
  return {
    ...toCard(row),
    firstName: row.firstName,
    lastName: row.lastName,
    preferredFoot: row.preferredFoot,
    nationality: row.nationality,
    joinedOn: row.joinedOn,
    bio: row.bio,
    footballBackground: row.footballBackground,
    developmentFocus: row.developmentFocus,
  };
}

const COUNTED_EVENTS = ["goal", "penalty_goal", "yellow_card", "red_card"] as const;

/**
 * Goals and cards recorded for a player in completed, published matches, or
 * null when nothing has been recorded (so no "0 goals" is shown for a record
 * that may simply be incomplete). Demonstration matches never count towards a
 * real player's record.
 */
export async function getPlayerMatchStats(
  db: Database,
  player: { id: string; isDemo: boolean },
): Promise<PlayerMatchStats | null> {
  const rows = await db
    .select({ kind: fixtureEvents.kind, total: count() })
    .from(fixtureEvents)
    .innerJoin(fixtures, eq(fixtures.id, fixtureEvents.fixtureId))
    .where(
      and(
        eq(fixtureEvents.playerId, player.id),
        eq(fixtureEvents.forGoldenQueens, true),
        inArray(fixtureEvents.kind, [...COUNTED_EVENTS]),
        eq(fixtures.status, "completed"),
        eq(fixtures.publishStatus, "published"),
        player.isDemo ? undefined : eq(fixtures.isDemo, false),
      ),
    )
    .groupBy(fixtureEvents.kind);
  if (rows.length === 0) return null;

  const totalFor = (...kinds: string[]) =>
    rows.filter((row) => kinds.includes(row.kind)).reduce((sum, row) => sum + Number(row.total), 0);
  return {
    goals: totalFor("goal", "penalty_goal"),
    yellowCards: totalFor("yellow_card"),
    redCards: totalFor("red_card"),
  };
}
