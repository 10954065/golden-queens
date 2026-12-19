import { and, asc, eq, lte } from "drizzle-orm";
import type { Database } from "@/db/client";
import { mediaAssets, staff } from "@/db/schema";
import { consentedImageOn, publicImageColumns, toPublicImage, type PublicImage } from "@/features/media/public-image";

export type StaffDepartment = (typeof staff.department.enumValues)[number];

/** Upper bound for the public technical team read. */
export const MAX_STAFF_MEMBERS = 100;

/** A published technical team profile. Never consent records or internal notes. */
export interface StaffProfile {
  id: string;
  slug: string;
  name: string;
  roleTitle: string;
  department: StaffDepartment;
  bio: string | null;
  /** Exactly as recorded by the club; nothing is inferred from the role. */
  qualifications: string[];
  photo: PublicImage | null;
  isDemo: boolean;
}

/**
 * Published, consented staff profiles in the club's chosen order. Grouping by
 * department happens in the page, so the order inside a department is the
 * club's `sortOrder`.
 */
export async function listTechnicalTeam(db: Database, now: Date = new Date()): Promise<StaffProfile[]> {
  const rows = await db
    .select({
      id: staff.id,
      slug: staff.slug,
      name: staff.name,
      roleTitle: staff.roleTitle,
      department: staff.department,
      bio: staff.bio,
      qualifications: staff.qualifications,
      isDemo: staff.isDemo,
      ...publicImageColumns,
    })
    .from(staff)
    .leftJoin(mediaAssets, consentedImageOn(staff.photoId))
    .where(and(eq(staff.status, "published"), eq(staff.publicationConsent, true), lte(staff.publishedAt, now)))
    .orderBy(asc(staff.sortOrder), asc(staff.name))
    .limit(MAX_STAFF_MEMBERS);

  return rows.map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    roleTitle: row.roleTitle,
    department: row.department,
    bio: row.bio,
    qualifications: row.qualifications.filter((item) => item.trim().length > 0),
    photo: toPublicImage(row),
    isDemo: row.isDemo,
  }));
}
