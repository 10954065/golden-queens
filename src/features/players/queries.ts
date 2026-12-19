import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import {
  findPlayerProfile,
  getPlayerMatchStats,
  listPlayerSlugs,
  listSpotlightPlayers,
  listSquadPlayers,
  MAX_SQUAD_PLAYERS,
  type PlayerCard,
  type PlayerMatchStats,
  type PlayerProfile,
} from "./repository";

/** Keep a failed read only briefly so an outage is not served for hours. */
function cacheFor(ok: boolean) {
  if (ok) {
    cacheLife("hours");
  } else {
    cacheLife("seconds");
  }
}

export async function getSpotlightPlayers(limit = 4): Promise<PlayerCard[]> {
  "use cache";
  cacheTag(CACHE_TAGS.players, CACHE_TAGS.media);
  const result = await runPublicQuery("players.spotlight", [], (db) => listSpotlightPlayers(db, limit));
  cacheFor(result.ok);
  return result.value;
}

export interface SquadResult {
  players: PlayerCard[];
  /** False when the database could not be read; the page says so instead of showing an empty squad. */
  ok: boolean;
}

export async function getSquad(): Promise<SquadResult> {
  "use cache";
  cacheTag(CACHE_TAGS.players, CACHE_TAGS.media);
  const result = await runPublicQuery("players.squad", [], (db) => listSquadPlayers(db));
  if (result.value.length >= MAX_SQUAD_PLAYERS) {
    console.warn(`[players] the squad listing reached its cap of ${MAX_SQUAD_PLAYERS}; later players are not listed`);
  }
  cacheFor(result.ok);
  return { players: result.value, ok: result.ok };
}

export async function getPlayerSlugs(): Promise<string[]> {
  "use cache";
  cacheTag(CACHE_TAGS.players);
  const result = await runPublicQuery("players.slugs", [], (db) => listPlayerSlugs(db));
  cacheFor(result.ok);
  return result.value;
}

export type PlayerLookup =
  | { status: "found"; player: PlayerProfile; stats: PlayerMatchStats | null }
  | { status: "missing" }
  /** The database could not be read: show a temporary notice, never a 404. */
  | { status: "unavailable" };

export async function getPlayerProfile(slug: string): Promise<PlayerLookup> {
  "use cache";
  cacheTag(CACHE_TAGS.players, CACHE_TAGS.media, CACHE_TAGS.fixtures);
  const result = await runPublicQuery<PlayerLookup>("players.profile", { status: "unavailable" }, async (db) => {
    const player = await findPlayerProfile(db, slug);
    if (!player) return { status: "missing" };
    return { status: "found", player, stats: await getPlayerMatchStats(db, player) };
  });
  cacheFor(result.ok);
  return result.value;
}
