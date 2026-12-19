import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { listSpotlightPlayers, type PlayerCard } from "./repository";

export async function getSpotlightPlayers(limit = 4): Promise<PlayerCard[]> {
  "use cache";
  cacheTag(CACHE_TAGS.players, CACHE_TAGS.media);
  const result = await runPublicQuery("players.spotlight", [], (db) => listSpotlightPlayers(db, limit));
  if (result.ok) {
    cacheLife("hours");
  } else {
    // Keep a failed read only briefly so an outage is not served for hours.
    cacheLife("seconds");
  }
  return result.value;
}
