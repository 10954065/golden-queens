"use server";

import { headers } from "next/headers";
import { getSiteUrl } from "@/config/site";
import { getDb, isDatabaseConfigured } from "@/db/client";
import { getServerEnv } from "@/lib/env";
import { getMailer } from "@/lib/mail/mailer";
import { getClientIp, inspectSubmission } from "@/lib/security/form-guard";
import {
  SIGNUP_MESSAGES,
  type ConfirmFormState,
  type SignupFormState,
  type UnsubscribeFormState,
} from "./form-state";
import { processConfirmation, processSignup, processUnsubscribe, type NewsletterDeps } from "./handlers";
import { parseSignupForm } from "./schema";

const MAX_ECHO_EMAIL = 254;
const MAX_ECHO_NAME = 80;

/** Real dependencies, or null when the database or secret is not configured. */
async function resolveDeps(): Promise<NewsletterDeps | null> {
  if (!isDatabaseConfigured()) return null;
  const secret = getServerEnv().AUTH_SECRET;
  if (!secret) return null;
  const requestHeaders = await headers();
  return {
    db: getDb(),
    secret,
    siteUrl: getSiteUrl(),
    mailer: getMailer(),
    clientIp: getClientIp(requestHeaders),
  };
}

function field(formData: FormData, name: string, max: number): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.slice(0, max) : "";
}

export async function subscribeToNewsletter(_previous: SignupFormState, formData: FormData): Promise<SignupFormState> {
  const values = {
    email: field(formData, "email", MAX_ECHO_EMAIL),
    firstName: field(formData, "firstName", MAX_ECHO_NAME),
  };

  // Suspected bots get the normal success message and nothing is stored.
  if (inspectSubmission(formData).suspected) return { status: "success", message: SIGNUP_MESSAGES.success };

  const parsed = parseSignupForm(formData);
  if (!parsed.success) {
    return { status: "error", message: SIGNUP_MESSAGES.invalid, fieldErrors: parsed.fieldErrors, values };
  }

  try {
    const deps = await resolveDeps();
    if (!deps) {
      console.error("[newsletter] sign-up unavailable: DATABASE_URL or AUTH_SECRET is not set");
      return { status: "error", message: SIGNUP_MESSAGES.unavailable, values };
    }

    const result = await processSignup(deps, parsed.data);
    if (result.ok) return { status: "success", message: SIGNUP_MESSAGES.success };
    const message = result.reason === "rate_limited" ? SIGNUP_MESSAGES.rateLimited : SIGNUP_MESSAGES.unavailable;
    return { status: "error", message, values };
  } catch (error) {
    console.error("[newsletter] sign-up failed", error);
    return { status: "error", message: SIGNUP_MESSAGES.failed, values };
  }
}

export async function confirmNewsletterSubscription(
  _previous: ConfirmFormState,
  formData: FormData,
): Promise<ConfirmFormState> {
  const token = field(formData, "token", 256);
  try {
    const deps = await resolveDeps();
    if (!deps) return { status: "unavailable" };
    return { status: await processConfirmation(deps, token) };
  } catch (error) {
    console.error("[newsletter] confirmation failed", error);
    return { status: "unavailable" };
  }
}

export async function unsubscribeFromNewsletter(
  _previous: UnsubscribeFormState,
  formData: FormData,
): Promise<UnsubscribeFormState> {
  const id = field(formData, "id", 64);
  const signature = field(formData, "sig", 128);
  try {
    const deps = await resolveDeps();
    if (!deps) return { status: "unavailable" };
    return { status: await processUnsubscribe(deps, id, signature) };
  } catch (error) {
    console.error("[newsletter] unsubscribe failed", error);
    return { status: "unavailable" };
  }
}
