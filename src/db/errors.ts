/**
 * Postgres errors without their personal data. Drizzle's query errors quote
 * the query parameters in their message, and Postgres quotes the failing row
 * in a CHECK violation's detail, so neither may reach a log line for tables
 * holding personal data. These helpers read only the SQLSTATE code and the
 * constraint name.
 */

export interface PgErrorInfo {
  /** Five-character SQLSTATE, e.g. "23505" for a unique violation. */
  code: string;
  constraint?: string;
}

const SQLSTATE = /^[0-9A-Z]{5}$/;
const MAX_CAUSE_DEPTH = 5;

function readString(value: unknown, key: string): string | undefined {
  if (typeof value !== "object" || value === null || !(key in value)) return undefined;
  const field = (value as Record<string, unknown>)[key];
  return typeof field === "string" ? field : undefined;
}

function causeOf(value: unknown): unknown {
  return typeof value === "object" && value !== null ? (value as { cause?: unknown }).cause : undefined;
}

/** The Postgres error inside a driver or Drizzle wrapper, or null when there is none. */
export function pgErrorInfo(error: unknown): PgErrorInfo | null {
  let current: unknown = error;
  for (let depth = 0; depth <= MAX_CAUSE_DEPTH && current; depth += 1) {
    const code = readString(current, "code");
    if (code && SQLSTATE.test(code)) return { code, constraint: readString(current, "constraint") };
    current = causeOf(current);
  }
  return null;
}

export function isUniqueViolation(error: unknown, constraint: string): boolean {
  const info = pgErrorInfo(error);
  return info?.code === "23505" && info.constraint === constraint;
}

/**
 * A log-safe summary: the SQLSTATE and constraint for database errors, or the
 * innermost error's name and system code (e.g. ECONNREFUSED) otherwise. Never
 * includes a message, which may quote submitted values.
 */
export function describeDbError(error: unknown): string {
  const info = pgErrorInfo(error);
  if (info) return `postgres ${info.code}${info.constraint ? ` (${info.constraint})` : ""}`;

  let innermost: unknown = error;
  for (let depth = 0; depth < MAX_CAUSE_DEPTH && causeOf(innermost); depth += 1) {
    innermost = causeOf(innermost);
  }
  const name = readString(innermost, "name") ?? "UnknownError";
  const code = readString(innermost, "code");
  return code ? `${name} ${code}` : name;
}
