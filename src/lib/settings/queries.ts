import "server-only";
import { cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { cacheForContent } from "@/lib/cache-life";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { readPublicSettings } from "./repository";
import { NO_PUBLIC_SETTINGS, type PublicSettings } from "./schema";

/*
 * Cached public read of the club's confirmed contact details, social accounts
 * and verified location. Admin edits to settings must call
 * updateTag(CACHE_TAGS.settings).
 */

export async function getPublicSettings(): Promise<PublicSettings> {
  "use cache";
  cacheTag(CACHE_TAGS.settings);
  const result = await runPublicQuery("settings.public", NO_PUBLIC_SETTINGS, async (db) => {
    const { settings, invalid } = await readPublicSettings(db);
    if (invalid.length) console.error(`[settings] ignoring invalid values for: ${invalid.join(", ")}`);
    return settings;
  });
  cacheForContent(result.ok);
  return result.value;
}
