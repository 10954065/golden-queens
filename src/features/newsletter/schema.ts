import { z } from "zod";

/** RFC 5321 limits an address to 254 characters. */
const MAX_EMAIL_LENGTH = 254;
const MAX_FIRST_NAME_LENGTH = 80;

export const newsletterSignupSchema = z.object({
  email: z
    .string({ error: "Enter your email address." })
    .trim()
    .toLowerCase()
    .min(1, "Enter your email address.")
    .max(MAX_EMAIL_LENGTH, "That email address is too long.")
    .pipe(z.email("Enter a valid email address, like name@example.com.")),
  firstName: z
    .string()
    .trim()
    .max(MAX_FIRST_NAME_LENGTH, `Keep your first name under ${MAX_FIRST_NAME_LENGTH} characters.`)
    .optional()
    .transform((value) => (value ? value : undefined)),
  consent: z.literal(true, { error: "Please confirm you would like to receive club news by email." }),
});

/** Validated sign-up; the schema's output is assignable to this shape. */
export interface NewsletterSignupInput {
  email: string;
  firstName?: string;
  consent: true;
}

export type NewsletterField = "email" | "firstName" | "consent";

export type ParsedSignup =
  | { success: true; data: NewsletterSignupInput }
  | { success: false; fieldErrors: Partial<Record<NewsletterField, string>> };

/** Reads the sign-up form (a ticked checkbox posts "on") and validates it. */
export function parseSignupForm(formData: FormData): ParsedSignup {
  const firstName = formData.get("firstName");
  const raw = {
    email: formData.get("email") ?? "",
    firstName: typeof firstName === "string" ? firstName : undefined,
    consent: formData.get("consent") === "on",
  };
  const result = newsletterSignupSchema.safeParse(raw);
  if (result.success) return { success: true, data: result.data };

  const fieldErrors: Partial<Record<NewsletterField, string>> = {};
  for (const issue of result.error.issues) {
    const field = issue.path[0] as NewsletterField | undefined;
    if (field && !fieldErrors[field]) fieldErrors[field] = issue.message;
  }
  return { success: false, fieldErrors };
}
