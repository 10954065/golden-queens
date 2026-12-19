import { and, asc, eq, lte, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { clubMilestones } from "@/db/schema";

/** A generous ceiling so a runaway table can never produce an unbounded page. */
export const MAX_TIMELINE_MILESTONES = 100;

export interface TimelineMilestone {
  id: string;
  year: number;
  /** 1 to 12, or null when the club knows only the year. */
  month: number | null;
  title: string;
  summary: string;
  isDemo: boolean;
}

/**
 * Published milestones in chronological order. Drafts, archived entries and
 * scheduled ones (published_at still in the future) never appear. Within a
 * year, year-only milestones come before dated ones, then the editor's order.
 */
export async function listPublishedMilestones(db: Database, now: Date = new Date()): Promise<TimelineMilestone[]> {
  return db
    .select({
      id: clubMilestones.id,
      year: clubMilestones.year,
      month: clubMilestones.month,
      title: clubMilestones.title,
      summary: clubMilestones.summary,
      isDemo: clubMilestones.isDemo,
    })
    .from(clubMilestones)
    .where(and(eq(clubMilestones.status, "published"), lte(clubMilestones.publishedAt, now)))
    .orderBy(
      asc(clubMilestones.year),
      sql`${clubMilestones.month} asc nulls first`,
      asc(clubMilestones.sortOrder),
      asc(clubMilestones.createdAt),
    )
    .limit(MAX_TIMELINE_MILESTONES);
}
