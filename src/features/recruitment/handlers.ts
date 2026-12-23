import type { Database } from "@/db/client";
import { formatKickoffTime, formatLongDate } from "@/lib/format";
import { describeMailFailure, mailboxKey } from "@/lib/mail/delivery";
import type { Mailer } from "@/lib/mail/mailer";
import { runAfterSave } from "@/lib/forms/submission";
import { hashIdentifier, hashIp } from "@/lib/security/crypto";
import { consumeRateLimit, type RateLimitRule } from "@/lib/security/rate-limit";
import { applicationAcknowledgementEmail, newApplicationNotificationEmail } from "./emails";
import { insertApplication } from "./repository";
import type { ApplicationInput } from "./schema";

/**
 * The application use-case with every dependency injected, so the whole flow
 * is testable without Next.js. The server action wires the real database,
 * secret, mailer, club inbox and request IP.
 */

export interface RecruitmentDeps {
  db: Database;
  /** AUTH_SECRET: keys the IP and contact hashes used for throttling. */
  secret: string;
  siteUrl: URL;
  mailer: Mailer;
  /** CLUB_INBOX_EMAIL, told about each new application; null when not configured. */
  clubInbox: string | null;
  /** Null when the request carries no address; the per-IP limit is then skipped (see getClientIp). */
  clientIp: string | null;
  now?: Date;
  createReference?: () => string;
}

const HOUR_MS = 60 * 60 * 1000;

/** Per network: room for a family or a school coach applying for several players. */
export const APPLY_IP_LIMIT: RateLimitRule = { action: "application-ip", limit: 6, windowMs: HOUR_MS };
/** Per contact number: a parent can still apply for several children in one day. */
export const APPLY_CONTACT_LIMIT: RateLimitRule = { action: "application-contact", limit: 5, windowMs: 24 * HOUR_MS };
/** Per email address: caps acknowledgements to any one inbox, so the form cannot flood someone. */
export const ACK_EMAIL_LIMIT: RateLimitRule = { action: "application-ack-email", limit: 3, windowMs: 24 * HOUR_MS };
/**
 * Across the whole site: far above a small club's busiest hour, it caps the damage when the
 * per-network limit cannot help (a proxy that passes on a client-chosen IP header, or none).
 */
export const APPLY_GLOBAL_LIMIT: RateLimitRule = { action: "application-all", limit: 100, windowMs: HOUR_MS };
const GLOBAL_KEY = "site";

export { mailboxKey } from "@/lib/mail/delivery";

/** The last nine digits identify a Ghanaian number however it was typed ("024..." or "+233 24..."). */
const CONTACT_KEY_DIGITS = 9;

export type ApplicationResult = { ok: true; reference: string } | { ok: false; reason: "rate_limited" };

async function sendAcknowledgement(deps: RecruitmentDeps, input: ApplicationInput, reference: string, now: Date) {
  const to = input.guardian ? input.guardian.email : input.playerEmail;
  if (!to) return;

  const limit = await consumeRateLimit(deps.db, ACK_EMAIL_LIMIT, hashIdentifier(deps.secret, mailboxKey(to)), now);
  if (!limit.allowed) return;

  const email = applicationAcknowledgementEmail({ reference, siteUrl: deps.siteUrl.toString() });
  const failure = describeMailFailure(await deps.mailer.send({ ...email, to, idempotencyKey: `application-ack:${reference}` }));
  if (failure) console.error(`[recruitment] acknowledgement for ${reference} not sent (${failure})`);
}

async function notifyClub(deps: RecruitmentDeps, input: ApplicationInput, reference: string, now: Date) {
  if (!deps.clubInbox) return;

  const email = newApplicationNotificationEmail({
    reference,
    completedByGuardian: input.completedBy === "guardian",
    receivedAt: `${formatLongDate(now)} at ${formatKickoffTime(now, false)}`,
    siteUrl: deps.siteUrl.toString(),
  });
  const failure = describeMailFailure(
    await deps.mailer.send({ ...email, to: deps.clubInbox, idempotencyKey: `application-notify:${reference}` }),
  );
  if (failure) console.error(`[recruitment] club notification for ${reference} not sent (${failure})`);
}

export async function processApplication(deps: RecruitmentDeps, input: ApplicationInput): Promise<ApplicationResult> {
  const now = deps.now ?? new Date();
  const ipHash = deps.clientIp ? hashIp(deps.secret, deps.clientIp, now) : undefined;

  if (ipHash) {
    const byIp = await consumeRateLimit(deps.db, APPLY_IP_LIMIT, ipHash, now);
    if (!byIp.allowed) return { ok: false, reason: "rate_limited" };
  }

  // Validation guarantees a phone on each route: the guardian's, or the player's own. Only
  // valid applications reach this point, and each is stored where staff can see it.
  const contactPhone = input.guardian?.phone ?? input.playerPhone ?? "";
  const contactKey = hashIdentifier(deps.secret, contactPhone.replace(/\D/g, "").slice(-CONTACT_KEY_DIGITS));
  const byContact = await consumeRateLimit(deps.db, APPLY_CONTACT_LIMIT, contactKey, now);
  if (!byContact.allowed) return { ok: false, reason: "rate_limited" };

  // Last, so one network that hits its own limit does not use up everyone else's allowance.
  const overall = await consumeRateLimit(deps.db, APPLY_GLOBAL_LIMIT, GLOBAL_KEY, now);
  if (!overall.allowed) return { ok: false, reason: "rate_limited" };

  const stored = await insertApplication(deps.db, input, { now, ipHash, createReference: deps.createReference });

  await Promise.all([
    runAfterSave("recruitment", "acknowledgement", () => sendAcknowledgement(deps, input, stored.reference, now)),
    runAfterSave("recruitment", "club notification", () => notifyClub(deps, input, stored.reference, now)),
  ]);
  return { ok: true, reference: stored.reference };
}
