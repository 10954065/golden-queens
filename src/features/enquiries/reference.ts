import { createReference, referencePattern } from "@/lib/forms/submission";

/** Contact messages are GQC-XXXX-XXXX; partnership enquiries are GQP-XXXX-XXXX. */
export const CONTACT_REFERENCE_PATTERN = referencePattern("GQC");
export const PARTNERSHIP_REFERENCE_PATTERN = referencePattern("GQP");

export function createContactReference(): string {
  return createReference("GQC");
}

export function createPartnershipReference(): string {
  return createReference("GQP");
}
