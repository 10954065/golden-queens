/**
 * Slugs appear in public URLs (/team/<slug>): lowercase words joined by single
 * hyphens. The database enforces the same pattern (it is inlined into CHECK
 * constraints, so keep it free of quotes), and route handlers use
 * `isValidSlug` to reject malformed URLs before touching the database.
 *
 * No imports: the Drizzle schema imports this file by relative path.
 */
export const SLUG_PATTERN = "^[a-z0-9]+(-[a-z0-9]+)*$";

/** Generous cap for URL parameters; real slugs are far shorter. */
export const MAX_SLUG_LENGTH = 120;

const slugRegex = new RegExp(SLUG_PATTERN);

export function isValidSlug(value: string): boolean {
  return value.length > 0 && value.length <= MAX_SLUG_LENGTH && slugRegex.test(value);
}
