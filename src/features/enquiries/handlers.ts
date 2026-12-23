import type { Database } from "@/db/client";
import { formatKickoffTime, formatLongDate } from "@/lib/format";
import { runAfterSave } from "@/lib/forms/submission";
import { describeMailFailure, mailboxKey } from "@/lib/mail/delivery";
import type { Mailer, MailMessage } from "@/lib/mail/mailer";
import { hashIdentifier, hashIp } from "@/lib/security/crypto";
import { consumeRateLimit, type RateLimitRule } from "@/lib/security/rate-limit";
import {
  contactAcknowledgementEmail,
  newContactMessageNotificationEmail,
  newPartnershipEnquiryNotificationEmail,
  partnershipAcknowledgementEmail,
} from "./emails";
import { insertContactMessage, insertPartnershipEnquiry, type InsertEnquiryOptions, type StoredEnquiry } from "./repository";
import type { ContactInput, PartnershipInput } from "./schema";

/**
 * The contact and partnership use-cases with every dependency injected, so
 * each flow is testable without Next.js. The server actions wire the real
 * database, secret, mailer, club inbox and request IP.
 */

export interface EnquiryDeps {
  db: Database;
  /** AUTH_SECRET: keys the IP and email hashes used for throttling. */
  secret: string;
  siteUrl: URL;
  mailer: Mailer;
  /** CLUB_INBOX_EMAIL, told about each new submission; null when not configured. */
  clubInbox: string | null;
  /** Null when the request carries no address; the per-IP limit is then skipped (see getClientIp). */
  clientIp: string | null;
  now?: Date;
  createReference?: () => string;
}

const HOUR_MS = 60 * 60 * 1000;
const DAY_MS = 24 * HOUR_MS;
const GLOBAL_KEY = "site";

interface EnquiryLimits {
  /** Per network. */
  ip: RateLimitRule;
  /** Per sender's email address: the one contact detail both forms require. */
  sender: RateLimitRule;
  /**
   * Across the whole site: far above a small club's busiest hour, it caps the damage when the
   * per-network limit cannot help (a proxy that passes on a client-chosen IP header, or none).
   */
  global: RateLimitRule;
}

export const CONTACT_LIMITS: EnquiryLimits = {
  ip: { action: "contact-ip", limit: 5, windowMs: HOUR_MS },
  sender: { action: "contact-sender", limit: 5, windowMs: DAY_MS },
  global: { action: "contact-all", limit: 100, windowMs: HOUR_MS },
};

export const PARTNERSHIP_LIMITS: EnquiryLimits = {
  ip: { action: "partnership-ip", limit: 5, windowMs: HOUR_MS },
  sender: { action: "partnership-sender", limit: 3, windowMs: DAY_MS },
  global: { action: "partnership-all", limit: 50, windowMs: HOUR_MS },
};

/** Shared by both forms: caps acknowledgements to any one inbox, so neither form can flood someone. */
export const ENQUIRY_ACK_EMAIL_LIMIT: RateLimitRule = { action: "enquiry-ack-email", limit: 3, windowMs: DAY_MS };

export type EnquiryResult = { ok: true; reference: string } | { ok: false; reason: "rate_limited" };

type EmailWithoutRecipient = Omit<MailMessage, "to">;

interface EnquiryFlow<Input extends { email: string }> {
  /** Log scope and email idempotency prefix. */
  scope: "contact" | "partnership";
  limits: EnquiryLimits;
  insert: (db: Database, input: Input, options: InsertEnquiryOptions) => Promise<StoredEnquiry>;
  acknowledgement: (params: { reference: string; siteUrl: string }) => EmailWithoutRecipient;
  notification: (input: Input, params: { reference: string; receivedAt: string; siteUrl: string }) => EmailWithoutRecipient;
}

async function sendAcknowledgement<Input extends { email: string }>(
  flow: EnquiryFlow<Input>,
  deps: EnquiryDeps,
  to: string,
  mailbox: string,
  reference: string,
  now: Date,
) {
  const limit = await consumeRateLimit(deps.db, ENQUIRY_ACK_EMAIL_LIMIT, mailbox, now);
  if (!limit.allowed) return;

  const email = flow.acknowledgement({ reference, siteUrl: deps.siteUrl.toString() });
  const failure = describeMailFailure(await deps.mailer.send({ ...email, to, idempotencyKey: `${flow.scope}-ack:${reference}` }));
  if (failure) console.error(`[${flow.scope}] acknowledgement for ${reference} not sent (${failure})`);
}

async function notifyClub<Input extends { email: string }>(
  flow: EnquiryFlow<Input>,
  deps: EnquiryDeps,
  input: Input,
  reference: string,
  now: Date,
) {
  if (!deps.clubInbox) return;

  const email = flow.notification(input, {
    reference,
    receivedAt: `${formatLongDate(now)} at ${formatKickoffTime(now, false)}`,
    siteUrl: deps.siteUrl.toString(),
  });
  const failure = describeMailFailure(
    await deps.mailer.send({ ...email, to: deps.clubInbox, idempotencyKey: `${flow.scope}-notify:${reference}` }),
  );
  if (failure) console.error(`[${flow.scope}] club notification for ${reference} not sent (${failure})`);
}

async function processEnquiry<Input extends { email: string }>(
  flow: EnquiryFlow<Input>,
  deps: EnquiryDeps,
  input: Input,
): Promise<EnquiryResult> {
  const now = deps.now ?? new Date();
  const ipHash = deps.clientIp ? hashIp(deps.secret, deps.clientIp, now) : undefined;

  if (ipHash) {
    const byIp = await consumeRateLimit(deps.db, flow.limits.ip, ipHash, now);
    if (!byIp.allowed) return { ok: false, reason: "rate_limited" };
  }

  const mailbox = hashIdentifier(deps.secret, mailboxKey(input.email));
  const bySender = await consumeRateLimit(deps.db, flow.limits.sender, mailbox, now);
  if (!bySender.allowed) return { ok: false, reason: "rate_limited" };

  // Last, so one network that hits its own limit does not use up everyone else's allowance.
  const overall = await consumeRateLimit(deps.db, flow.limits.global, GLOBAL_KEY, now);
  if (!overall.allowed) return { ok: false, reason: "rate_limited" };

  const stored = await flow.insert(deps.db, input, { ipHash, createReference: deps.createReference });

  await Promise.all([
    runAfterSave(flow.scope, "acknowledgement", () =>
      sendAcknowledgement(flow, deps, input.email, mailbox, stored.reference, now),
    ),
    runAfterSave(flow.scope, "club notification", () => notifyClub(flow, deps, input, stored.reference, now)),
  ]);
  return { ok: true, reference: stored.reference };
}

const CONTACT_FLOW: EnquiryFlow<ContactInput> = {
  scope: "contact",
  limits: CONTACT_LIMITS,
  insert: insertContactMessage,
  acknowledgement: contactAcknowledgementEmail,
  notification: (input, params) => newContactMessageNotificationEmail({ ...params, topic: input.topic }),
};

const PARTNERSHIP_FLOW: EnquiryFlow<PartnershipInput> = {
  scope: "partnership",
  limits: PARTNERSHIP_LIMITS,
  insert: insertPartnershipEnquiry,
  acknowledgement: partnershipAcknowledgementEmail,
  notification: (input, params) =>
    newPartnershipEnquiryNotificationEmail({ ...params, partnerType: input.partnerType, interests: input.interests }),
};

export function processContactMessage(deps: EnquiryDeps, input: ContactInput): Promise<EnquiryResult> {
  return processEnquiry(CONTACT_FLOW, deps, input);
}

export function processPartnershipEnquiry(deps: EnquiryDeps, input: PartnershipInput): Promise<EnquiryResult> {
  return processEnquiry(PARTNERSHIP_FLOW, deps, input);
}
