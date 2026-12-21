import { randomInt } from "node:crypto";

/**
 * Application references such as "GQ-7K3M-Q9TX": what families quote when
 * they contact the club, and the only identifier any email carries. Crockford
 * base32 leaves out I, L, O and U, so a reference read aloud or copied by
 * hand cannot be confused. Eight characters give about 10^12 combinations;
 * the database's unique index catches the rare collision, which is retried.
 */

const ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
const GROUP_LENGTH = 4;

export const REFERENCE_PATTERN = /^GQ-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$/;

function randomGroup(): string {
  return Array.from({ length: GROUP_LENGTH }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
}

export function createApplicationReference(): string {
  return `GQ-${randomGroup()}-${randomGroup()}`;
}
