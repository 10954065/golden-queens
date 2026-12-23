import { createReference, referencePattern } from "@/lib/forms/submission";

/** Application references such as "GQ-7K3M-Q9TX" (see createReference for the format). */
export const REFERENCE_PATTERN = referencePattern("GQ");

export function createApplicationReference(): string {
  return createReference("GQ");
}
