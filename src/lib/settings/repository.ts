import { inArray } from "drizzle-orm";
import type { Database } from "@/db/client";
import { siteSettings } from "@/db/schema";
import { parsePublicSettings, PUBLIC_SETTING_KEYS, type ParsedPublicSettings } from "./schema";

/** The settings public pages may show, validated; anything invalid is reported and left out. */
export async function readPublicSettings(db: Database): Promise<ParsedPublicSettings> {
  const rows = await db
    .select({ key: siteSettings.key, value: siteSettings.value })
    .from(siteSettings)
    .where(inArray(siteSettings.key, [...PUBLIC_SETTING_KEYS]));
  return parsePublicSettings(rows);
}
