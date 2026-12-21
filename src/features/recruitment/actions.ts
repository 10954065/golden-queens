"use server";

import { headers } from "next/headers";
import { getSiteUrl } from "@/config/site";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { describeDbError } from "@/db/errors";
import { getServerEnv } from "@/lib/env";
import { getMailer } from "@/lib/mail/mailer";
import { getClientIp, inspectSubmission } from "@/lib/security/form-guard";
import { APPLICATION_MESSAGES, type ApplicationFormState } from "./form-state";
import { processApplication, type RecruitmentDeps } from "./handlers";
import { createApplicationReference } from "./reference";
import { parseApplication, readApplicationForm } from "./schema";

/** Real dependencies, or null when the database or secret is not configured. */
async function resolveDeps(): Promise<RecruitmentDeps | null> {
  if (!isDatabaseConfigured()) return null;
  const env = getServerEnv();
  if (!env.AUTH_SECRET) return null;
  const requestHeaders = await headers();
  return {
    db: getDb(),
    secret: env.AUTH_SECRET,
    siteUrl: getSiteUrl(),
    mailer: getMailer(),
    clubInbox: env.CLUB_INBOX_EMAIL ?? null,
    clientIp: getClientIp(requestHeaders),
  };
}

/**
 * Receives a player application from /join. Validation runs again here
 * whatever the browser checked, and the reply carries only the reference:
 * nothing stored is ever read back to the page.
 */
export async function submitApplication(
  _previous: ApplicationFormState,
  formData: FormData,
): Promise<ApplicationFormState> {
  // A filled honeypot is a bot: it sees an ordinary success and nothing is stored.
  const verdict = inspectSubmission(formData);
  if (verdict.suspected && verdict.reason === "honeypot") {
    return { status: "success", reference: createApplicationReference() };
  }

  const values = readApplicationForm(formData);
  // Too fast is usually a bot too, but could be a family using autofill: a real
  // application must never be dropped silently, so ask for it again instead.
  if (verdict.suspected) return { status: "error", message: APPLICATION_MESSAGES.tooFast, values };
  const parsed = parseApplication(values, new Date());
  if (!parsed.success) {
    return { status: "error", message: APPLICATION_MESSAGES.invalid, fieldErrors: parsed.fieldErrors, values };
  }

  try {
    const deps = await resolveDeps();
    if (!deps) {
      console.error("[recruitment] applications unavailable: DATABASE_URL or AUTH_SECRET is not set");
      return { status: "error", message: APPLICATION_MESSAGES.unavailable, values };
    }

    const result = await processApplication(deps, parsed.data);
    if (result.ok) return { status: "success", reference: result.reference };
    return { status: "error", message: APPLICATION_MESSAGES.rateLimited, values };
  } catch (error) {
    // Never log the error itself: database errors quote the submitted values.
    console.error(`[recruitment] application not saved: ${describeDbError(error)}`);
    return { status: "error", message: APPLICATION_MESSAGES.failed, values };
  }
}
