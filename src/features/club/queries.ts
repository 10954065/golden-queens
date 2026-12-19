import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { runPublicQuery } from "@/db/public-query";
import { CACHE_TAGS } from "@/lib/cache-tags";
import { listPublishedMilestones, type TimelineMilestone } from "./repository";

/** Confirmed milestones for the club timeline (the founding is built in separately). */
export async function getClubMilestones(): Promise<TimelineMilestone[]> {
  "use cache";
  cacheTag(CACHE_TAGS.milestones);
  const result = await runPublicQuery("club.milestones", [], (db) => listPublishedMilestones(db));
  if (result.ok) {
    cacheLife("hours");
  } else {
    // Keep a failed read only briefly so an outage is not served for hours.
    cacheLife("seconds");
  }
  return result.value;
}
