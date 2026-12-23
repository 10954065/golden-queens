import { z } from "zod";

/**
 * Field rules shared by the public forms (player applications, contact
 * messages, partnership enquiries). Pure: no Next.js or database imports, so
 * the same rules run in the browser for instant feedback and on the server,
 * which is the authority.
 */

export const FIELD_LIMITS = { name: 60, line: 80, paragraph: 1000, email: 254, phone: 24, url: 200 } as const;

/* ---------- Reading a submission ---------- */

const MAX_RAW_LENGTH = 4000;
// C0 controls and DEL, keeping tab and newline for the longer answers; then invisible
// characters that could disguise text in the admin area: direction overrides and
// isolates, zero-width space and the byte-order mark. Zero-width joiners stay, since
// some scripts and emoji need them.
const CONTROL_CHARACTERS =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u200B\u202A-\u202E\u2066-\u2069\uFEFF]/g;

export function cleanRawValue(value: string): string {
  return value.slice(0, MAX_RAW_LENGTH).replace(/\r\n?/g, "\n").replace(CONTROL_CHARACTERS, "");
}

/** Reads the named fields from a submission; anything else in the form is ignored. */
export function readFormValues<Field extends string>(
  formData: FormData,
  fields: readonly Field[],
): Partial<Record<Field, string>> {
  return Object.fromEntries(
    fields.flatMap((field) => {
      const raw = formData.get(field);
      return typeof raw === "string" ? [[field, cleanRawValue(raw)]] : [];
    }),
  ) as Partial<Record<Field, string>>;
}

/** Every value posted under one name (a group of checkboxes), cleaned. */
export function readFormList(formData: FormData, field: string): string[] {
  return formData.getAll(field).flatMap((raw) => (typeof raw === "string" ? [cleanRawValue(raw)] : []));
}

/** The first message for each field, keyed by the field name at the start of the issue path. */
export function firstIssuePerField<Field extends string>(
  issues: readonly z.core.$ZodIssue[],
): Partial<Record<Field, string>> {
  const errors: Partial<Record<Field, string>> = {};
  for (const issue of issues) {
    const field = issue.path[0] as Field | undefined;
    if (field && !errors[field]) errors[field] = issue.message;
  }
  return errors;
}

/* ---------- Text ---------- */

export const singleLine = (value: string) => value.replace(/\s+/g, " ").trim();
export const paragraphs = (value: string) =>
  value
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

/** Letters (any script), with spaces, hyphens, apostrophes and full stops between them. */
export const NAME_PATTERN = /^[\p{L}\p{M}](?:[\p{L}\p{M}'’ .-]*[\p{L}\p{M}.])?$/u;

export function personName(what: string, max: number = FIELD_LIMITS.name) {
  return z
    .string()
    .transform(singleLine)
    .pipe(
      z
        .string()
        .min(1, `Enter ${what}.`)
        .max(max, `Keep ${what} under ${max} characters.`)
        .regex(NAME_PATTERN, `Use letters, spaces, hyphens or apostrophes in ${what}.`),
    );
}

export function optionalName(what: string, max: number = FIELD_LIMITS.name) {
  return z
    .string()
    .transform(singleLine)
    .pipe(
      z
        .string()
        .max(max, `Keep ${what} under ${max} characters.`)
        .refine((value) => value === "" || NAME_PATTERN.test(value), {
          error: `Use letters, spaces, hyphens or apostrophes in ${what}.`,
        }),
    )
    .transform((value) => value || null);
}

export function requiredLine(what: string, max: number = FIELD_LIMITS.line) {
  return z
    .string()
    .transform(singleLine)
    .pipe(z.string().min(1, `Enter ${what}.`).max(max, `Keep this under ${max} characters.`));
}

export function optionalLine(max: number = FIELD_LIMITS.line) {
  return z
    .string()
    .transform(singleLine)
    .pipe(z.string().max(max, `Keep this under ${max} characters.`))
    .transform((value) => value || null);
}

export function requiredParagraphs(what: string, max: number = FIELD_LIMITS.paragraph) {
  return z
    .string()
    .transform(paragraphs)
    .pipe(z.string().min(1, `Enter ${what}.`).max(max, `Keep this under ${max} characters.`));
}

export function optionalParagraphs(max: number = FIELD_LIMITS.paragraph) {
  return z
    .string()
    .transform(paragraphs)
    .pipe(z.string().max(max, `Keep this under ${max} characters.`))
    .transform((value) => value || null);
}

/* ---------- Choices ---------- */

export interface Choice<Value extends string> {
  value: Value;
  label: string;
}

type ValuesOf<T extends readonly { value: string }[]> = T[number]["value"];

/** The values of a choice list, as the non-empty tuple z.enum expects. */
export function choiceValues<T extends readonly [{ value: string }, ...{ value: string }[]]>(
  choices: T,
): [ValuesOf<T>, ...ValuesOf<T>[]] {
  return choices.map((choice) => choice.value) as [ValuesOf<T>, ...ValuesOf<T>[]];
}

/** The label for a stored value, or null for an unknown or empty one. */
export function choiceLabel(choices: readonly Choice<string>[], value: string | null | undefined): string | null {
  return choices.find((choice) => choice.value === value)?.label ?? null;
}

export function optionalChoice<T extends readonly [{ value: string }, ...{ value: string }[]]>(choices: T) {
  return z
    .enum(["", ...choiceValues(choices)], { error: "Choose one of the options listed." })
    .transform((value) => (value === "" ? null : (value as T[number]["value"])));
}

/* ---------- Contact details ---------- */

const PHONE_CHARACTERS = /^\+?[\d\s().-]+$/;
const MIN_PHONE_DIGITS = 9;
const MAX_PHONE_DIGITS = 15;
const PHONE_ERROR = "Enter a phone number, like 024 123 4567 or +233 24 123 4567.";

/** "+233 24-123 4567" becomes "+233241234567"; null when it is not a plausible phone number. */
export function normalisePhone(value: string): string | null {
  const trimmed = value.trim();
  if (!PHONE_CHARACTERS.test(trimmed)) return null;
  const digits = trimmed.replace(/\D/g, "");
  if (digits.length < MIN_PHONE_DIGITS || digits.length > MAX_PHONE_DIGITS) return null;
  return `${trimmed.startsWith("+") ? "+" : ""}${digits}`;
}

export const optionalPhone = z
  .string()
  .max(FIELD_LIMITS.phone, PHONE_ERROR)
  .transform((value, ctx) => {
    if (value.trim() === "") return null;
    const phone = normalisePhone(value);
    if (phone) return phone;
    ctx.issues.push({ code: "custom", message: PHONE_ERROR, input: value });
    return z.NEVER;
  });

const emailFormat = z.email();
const EMAIL_ERROR = "Enter a valid email address, like name@example.com.";

export const optionalEmail = z
  .string()
  .trim()
  .toLowerCase()
  .max(FIELD_LIMITS.email, "That email address is too long.")
  .refine((value) => value === "" || emailFormat.safeParse(value).success, { error: EMAIL_ERROR })
  .transform((value) => value || null);

export const requiredEmail = z
  .string()
  .trim()
  .toLowerCase()
  .min(1, "Enter an email address so we can reply.")
  .max(FIELD_LIMITS.email, "That email address is too long.")
  .refine((value) => emailFormat.safeParse(value).success, { error: EMAIL_ERROR });

const WEBSITE_ERROR = "Enter a web address, like example.com or https://example.com.";

/**
 * A leading "word:" is a scheme ("https:", "javascript:"), except when a digit follows the
 * colon: then it is a host and port ("example.com:8443"), which still needs "https://".
 */
const LEADING_SCHEME = /^[a-z][a-z\d+.-]*:(?!\d)/i;

/** "example.com/about" becomes "https://example.com/about"; null when it is not a usable http(s) address. */
export function normaliseWebsite(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed === "" || /\s/.test(trimmed)) return null;
  const withScheme = LEADING_SCHEME.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    if (url.username || url.password || !url.hostname.includes(".")) return null;
    return url.toString();
  } catch {
    return null;
  }
}

export const optionalWebsite = z
  .string()
  .max(FIELD_LIMITS.url, `Keep the web address under ${FIELD_LIMITS.url} characters.`)
  .transform((value, ctx) => {
    if (value.trim() === "") return null;
    const website = normaliseWebsite(value);
    if (website) return website;
    ctx.issues.push({ code: "custom", message: WEBSITE_ERROR, input: value });
    return z.NEVER;
  });
