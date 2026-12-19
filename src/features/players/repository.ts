import { and, asc, eq, lte, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { mediaAssets, players } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export type PlayerPosition = (typeof players.position.enumValues)[number];
export type SquadGroup = (typeof players.squad.enumValues)[number];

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

export function playerDisplayName(player: { firstName: string; lastName: string; knownAs: string | null }): string {
  return player.knownAs?.trim() || `${player.firstName} ${player.lastName}`;
}

/** First team first, then the club's chosen order. */
const squadOrder = sql`CASE ${players.squad} WHEN 'first_team' THEN 0 WHEN 'development' THEN 1 ELSE 2 END`;

/**
 * Published players for the homepage spotlight. Consent is checked again
 * here (beyond the database constraint) so a query change can never expose
 * a profile without it.
 */
export async function listSpotlightPlayers(db: Database, limit: number, now: Date = new Date()): Promise<PlayerCard[]> {
  const rows = await db
    .select({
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
    })
    .from(players)
    .leftJoin(mediaAssets, consentedImageOn(players.photoId))
    .where(
      and(eq(players.status, "published"), eq(players.publicationConsent, true), lte(players.publishedAt, now)),
    )
    .orderBy(squadOrder, asc(players.sortOrder), asc(players.lastName))
    .limit(limit);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    displayName: playerDisplayName(row),
    shirtNumber: row.shirtNumber,
    position: row.position,
    positionDetail: row.positionDetail,
    squad: row.squad,
    photo: toPublicImage(row),
    isDemo: row.isDemo,
  }));
}
