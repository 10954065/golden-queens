import type { Database } from "@/db/client";
import { contactMessages, partnershipEnquiries } from "@/db/schema";
import { insertWithFreshReference } from "@/lib/forms/submission";
import { createContactReference, createPartnershipReference } from "./reference";
import type { ContactInput, PartnershipInput } from "./schema";

/**
 * Writes contact messages and partnership enquiries. There is deliberately no
 * public read here: both are read only by the admin area, behind its
 * permission checks.
 */

export interface StoredEnquiry {
  id: string;
  reference: string;
}

export interface InsertEnquiryOptions {
  /** Daily-rotating keyed hash of the client IP (never the IP itself). */
  ipHash?: string;
  /** Injected in tests to force a reference collision. */
  createReference?: () => string;
}

export function insertContactMessage(
  db: Database,
  input: ContactInput,
  options: InsertEnquiryOptions = {},
): Promise<StoredEnquiry> {
  const createReference = options.createReference ?? createContactReference;
  return insertWithFreshReference(createReference, "contact_messages_reference_key", async (reference) => {
    const [row] = await db
      .insert(contactMessages)
      .values({ reference, ...input, ipHash: options.ipHash ?? null })
      .returning({ id: contactMessages.id, reference: contactMessages.reference });
    return row;
  });
}

export function insertPartnershipEnquiry(
  db: Database,
  input: PartnershipInput,
  options: InsertEnquiryOptions = {},
): Promise<StoredEnquiry> {
  const createReference = options.createReference ?? createPartnershipReference;
  return insertWithFreshReference(createReference, "partnership_enquiries_reference_key", async (reference) => {
    const [row] = await db
      .insert(partnershipEnquiries)
      .values({ reference, ...input, ipHash: options.ipHash ?? null })
      .returning({ id: partnershipEnquiries.id, reference: partnershipEnquiries.reference });
    return row;
  });
}
