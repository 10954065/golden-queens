import { randomInt } from "node:crypto";
import { describeDbError, isUniqueViolation } from "@/db/errors";

/**
 * Helpers shared by the public form handlers (applications, contact
 * messages, partnership enquiries).
 */

/**
 * References such as "GQ-7K3M-Q9TX": what people quote when they contact the
 * club, and the only identifier any email carries. Crockford base32 leaves
 * out I, L, O and U, so a reference read aloud or copied by hand cannot be
 * confused. Eight characters give about 10^12 combinations; each table's
 * unique index catches the rare collision, which the caller retries.
 */
const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const GROUP_LENGTH = 4;
const GROUP = "[0-9A-HJKMNP-TV-Z]{4}";

/** GQ: player applications. GQP: partnership enquiries. GQC: contact messages. */
export type ReferencePrefix = "GQ" | "GQP" | "GQC";

function randomGroup(): string {
  return Array.from({ length: GROUP_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export function createReference(prefix: ReferencePrefix): string {
  return `${prefix}-${randomGroup()}-${randomGroup()}`;
}

export function referencePattern(prefix: ReferencePrefix): RegExp {
  return new RegExp(`^${prefix}-${GROUP}-${GROUP}$`);
}

const MAX_REFERENCE_ATTEMPTS = 3;

/**
 * Stores a submission under a fresh reference. `insert` writes one row and
 * returns it; a clash on the table's unique reference index (`constraint`)
 * is retried with a new reference, and any other failure is thrown.
 */
export async function insertWithFreshReference<Row>(
  createReference: () => string,
  constraint: string,
  insert: (reference: string) => Promise<Row | undefined>,
): Promise<Row> {
  for (let attempt = 1; ; attempt += 1) {
    try {
      const row = await insert(createReference());
      if (!row) throw new Error("Storing the submission returned no row");
      return row;
    } catch (error) {
      if (attempt < MAX_REFERENCE_ATTEMPTS && isUniqueViolation(error, constraint)) continue;
      throw error;
    }
  }
}

/**
 * Runs a step after a submission is stored (an acknowledgement, a club
 * notification). The submission already stands, so a failure here is logged
 * under the form's scope, never thrown back to the person who sent it.
 */
export async function runAfterSave(scope: string, step: string, run: () => Promise<void>): Promise<void> {
  try {
    await run();
  } catch (error) {
    console.error(`[${scope}] ${step} failed: ${describeDbError(error)}`);
  }
}
