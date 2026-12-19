import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { listTechnicalTeam, type StaffProfile } from "./repository";

export interface TechnicalTeamResult {
  members: StaffProfile[];
  /** False when the database could not be read; the page says so instead of claiming nobody is appointed. */
  ok: boolean;
}

export async function getTechnicalTeam(): Promise<TechnicalTeamResult> {
  "use cache";
  cacheTag(CACHE_TAGS.staff, CACHE_TAGS.media);
  const result = await runPublicQuery("staff.technicalTeam", [], (db) => listTechnicalTeam(db));
  if (result.ok) {
    cacheLife("hours");
  } else {
    // Keep a failed read only briefly so an outage is not served for hours.
    cacheLife("seconds");
  }
  return { members: result.value, ok: result.ok };
}
