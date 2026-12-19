import type { Database } from "@/db/client";
import type { Mailer } from "@/lib/mail/mailer";
import { hashIdentifier, hashIp, hashToken } from "@/lib/security/crypto";
import { consumeRateLimit, type RateLimitRule } from "@/lib/security/rate-limit";
import { confirmationEmail, welcomeEmail } from "./emails";
import { buildConfirmUrl, buildOneClickUnsubscribeUrl, buildUnsubscribeUrl, verifyUnsubscribe } from "./links";
import type { NewsletterSignupInput } from "./schema";
import { confirmSubscription, requestSubscription, unsubscribe, type ConfirmOutcome } from "./service";

/**
 * Newsletter use-cases with every dependency injected, so the full flow is
 * testable without Next.js. Server actions and route handlers wire the real
 * database, secret, mailer and request IP.
 */

export interface NewsletterDeps {
  db: Database;
  /** AUTH_SECRET: keys IP hashing and unsubscribe signatures. */
  secret: string;
  siteUrl: URL;
  mailer: Mailer;
  /** Null when the request carries no address; per-IP limits are then skipped (see getClientIp). */
  clientIp: string | null;
  now?: Date;
}

const HOUR_MS = 60 * 60 * 1000;

/** Per network: generous enough for a shared connection (school, family). */
export const SIGNUP_IP_LIMIT: RateLimitRule = { action: "newsletter-ip", limit: 8, windowMs: HOUR_MS };
/** Per address: stops the form being used to flood someone's inbox. */
export const SIGNUP_EMAIL_LIMIT: RateLimitRule = { action: "newsletter-email", limit: 3, windowMs: 24 * HOUR_MS };
export const CONFIRM_IP_LIMIT: RateLimitRule = { action: "newsletter-confirm-ip", limit: 20, windowMs: HOUR_MS };

export type SignupResult = { ok: true } | { ok: false; reason: "rate_limited" | "mail_unavailable" };

export async function processSignup(deps: NewsletterDeps, input: NewsletterSignupInput): Promise<SignupResult> {
  const now = deps.now ?? new Date();
  const ipHash = deps.clientIp ? hashIp(deps.secret, deps.clientIp, now) : undefined;

  if (ipHash) {
    const byIp = await consumeRateLimit(deps.db, SIGNUP_IP_LIMIT, ipHash, now);
    if (!byIp.allowed) return { ok: false, reason: "rate_limited" };
  }
  // Always applied, with or without an IP: caps mail to any one address.
  const byEmail = await consumeRateLimit(deps.db, SIGNUP_EMAIL_LIMIT, hashIdentifier(deps.secret, input.email), now);
  if (!byEmail.allowed) return { ok: false, reason: "rate_limited" };

  const outcome = await requestSubscription(
    deps.db,
    { email: input.email, firstName: input.firstName, source: "website", ipHash },
    now,
  );
  // Already confirmed: report success without sending anything, so the form
  // never reveals whether an address is on the list.
  if (outcome.kind === "already_confirmed") return { ok: true };

  const email = confirmationEmail({
    firstName: input.firstName,
    confirmUrl: buildConfirmUrl(deps.siteUrl, outcome.token),
  });
  const sent = await deps.mailer.send({
    ...email,
    to: input.email,
    idempotencyKey: `newsletter-confirm:${hashToken(outcome.token)}`,
  });

  if (sent.status === "failed" || sent.status === "skipped") {
    console.error(
      `[newsletter] confirmation email not sent (${sent.status === "failed" ? sent.error : sent.reason})`,
    );
    return { ok: false, reason: "mail_unavailable" };
  }
  return { ok: true };
}

export type ConfirmResult = ConfirmOutcome["kind"] | "rate_limited";

export async function processConfirmation(deps: NewsletterDeps, token: string): Promise<ConfirmResult> {
  const now = deps.now ?? new Date();
  // Tokens carry 256 bits of entropy, so this limit only curbs noise; without
  // an IP it is skipped rather than pooling unknown clients together.
  if (deps.clientIp) {
    const limit = await consumeRateLimit(deps.db, CONFIRM_IP_LIMIT, hashIp(deps.secret, deps.clientIp, now), now);
    if (!limit.allowed) return "rate_limited";
  }

  const outcome = await confirmSubscription(deps.db, token, now);
  if (outcome.kind !== "confirmed") return outcome.kind;

  // The welcome email is a courtesy: the subscription stands even if it fails.
  const email = welcomeEmail({
    firstName: outcome.firstName,
    unsubscribeUrl: buildUnsubscribeUrl(deps.siteUrl, deps.secret, outcome.subscriberId),
    oneClickUnsubscribeUrl: buildOneClickUnsubscribeUrl(deps.siteUrl, deps.secret, outcome.subscriberId),
    siteUrl: deps.siteUrl.toString(),
  });
  const sent = await deps.mailer.send({
    ...email,
    to: outcome.email,
    idempotencyKey: `newsletter-welcome:${outcome.subscriberId}`,
  });
  if (sent.status === "failed") console.error(`[newsletter] welcome email not sent (${sent.error})`);

  return "confirmed";
}

export type UnsubscribeResult = "unsubscribed" | "invalid";

export async function processUnsubscribe(
  deps: Pick<NewsletterDeps, "db" | "secret" | "now">,
  subscriberId: string,
  signature: string,
): Promise<UnsubscribeResult> {
  if (!verifyUnsubscribe(deps.secret, subscriberId, signature)) return "invalid";
  const outcome = await unsubscribe(deps.db, subscriberId, deps.now ?? new Date());
  return outcome.kind === "unsubscribed" ? "unsubscribed" : "invalid";
}
