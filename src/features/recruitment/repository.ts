import type { Database } from "@/db/client";
import { academyApplications, type NewAcademyApplication } from "@/db/schema";
import { insertWithFreshReference } from "@/lib/forms/submission";
import { createApplicationReference } from "./reference";
import type { ApplicationInput } from "./schema";

/**
 * Writes player applications. There is deliberately no public read here:
 * applications are read only by the admin area, behind its permission checks.
 */

const REFERENCE_CONSTRAINT = "academy_applications_reference_key";

export interface StoredApplication {
  id: string;
  reference: string;
}

export interface InsertApplicationOptions {
  now: Date;
  /** Daily-rotating keyed hash of the client IP (never the IP itself). */
  ipHash?: string;
  /** Injected in tests to force a reference collision. */
  createReference?: () => string;
}

function toRow(input: ApplicationInput, reference: string, options: InsertApplicationOptions): NewAcademyApplication {
  const guardian = input.guardian;
  return {
    reference,
    firstName: input.firstName,
    lastName: input.lastName,
    dateOfBirth: input.dateOfBirth,
    phone: input.playerPhone,
    email: input.playerEmail,
    area: input.area,
    preferredPosition: input.preferredPosition,
    experienceLevel: input.experienceLevel,
    currentClub: input.currentClub,
    experience: input.experience,
    educationStatus: input.educationStatus,
    aboutPlayer: input.aboutPlayer,
    howHeard: input.howHeard,
    guardianName: guardian?.name ?? null,
    guardianRelationship: guardian?.relationship ?? null,
    guardianPhone: guardian?.phone ?? null,
    guardianEmail: guardian?.email ?? null,
    consentGivenBy: input.completedBy === "guardian" ? "guardian" : "applicant",
    consentDataProcessing: true,
    consentSafeguarding: true,
    consentedAt: options.now,
    ipHash: options.ipHash ?? null,
  };
}

/** Stores a validated application with a fresh reference, retrying the rare reference collision. */
export async function insertApplication(
  db: Database,
  input: ApplicationInput,
  options: InsertApplicationOptions,
): Promise<StoredApplication> {
  const createReference = options.createReference ?? createApplicationReference;
  return insertWithFreshReference(createReference, REFERENCE_CONSTRAINT, async (reference) => {
    const [row] = await db
      .insert(academyApplications)
      .values(toRow(input, reference, options))
      .returning({ id: academyApplications.id, reference: academyApplications.reference });
    return row;
  });
}
