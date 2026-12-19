import { and, eq, gt, ne, sql } from "drizzle-orm";
import type { Database } from "@/db/client";
import { newsletterSubscribers } from "@/db/schema";
import { createToken, hashToken } from "@/lib/security/crypto";

/**
 * Double opt-in newsletter subscriptions. Only the SHA-256 of a confirmation
 * token is stored, so a database leak cannot be used to confirm addresses.
 */

export const CONFIRM_TOKEN_TTL_MS = 48 * 60 * 60 * 1000;
/** Tokens are 43 base64url characters; anything far longer is not ours. */
const MAX_TOKEN_LENGTH = 128;
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_PATTERN.test(value);
}

export interface SubscriptionRequest {
  email: string;
  firstName?: string;
  source?: string;
  ipHash?: string;
}

export type SubscribeOutcome =
  | { kind: "confirmation_required"; subscriberId: string; token: string }
  | { kind: "already_confirmed" };

/**
 * Creates a pending subscriber, or refreshes the token of one who is pending
 * or previously unsubscribed. Confirmed subscribers are left untouched. A
 * single atomic upsert, so concurrent sign-ups for one address are safe.
 */
export async function requestSubscription(
  db: Database,
  request: SubscriptionRequest,
  now: Date = new Date(),
): Promise<SubscribeOutcome> {
  const token = createToken();
  const confirmTokenHash = hashToken(token);
  const confirmTokenExpiresAt = new Date(now.getTime() + CONFIRM_TOKEN_TTL_MS);

  const [row] = await db
    .insert(newsletterSubscribers)
    .values({
      email: request.email,
      firstName: request.firstName ?? null,
      status: "pending",
      confirmTokenHash,
      confirmTokenExpiresAt,
      consentedAt: now,
      source: request.source ?? null,
      ipHash: request.ipHash ?? null,
    })
    .onConflictDoUpdate({
      target: newsletterSubscribers.email,
      set: {
        status: "pending",
        firstName: sql`coalesce(excluded.first_name, ${newsletterSubscribers.firstName})`,
        confirmTokenHash,
        confirmTokenExpiresAt,
        consentedAt: now,
        source: request.source ?? null,
        ipHash: request.ipHash ?? null,
      },
      setWhere: ne(newsletterSubscribers.status, "confirmed"),
    })
    .returning({ id: newsletterSubscribers.id });

  if (!row) return { kind: "already_confirmed" };
  return { kind: "confirmation_required", subscriberId: row.id, token };
}

export type ConfirmOutcome =
  | { kind: "confirmed"; subscriberId: string; email: string; firstName: string | null }
  | { kind: "expired" }
  | { kind: "invalid" };

export async function confirmSubscription(
  db: Database,
  token: string,
  now: Date = new Date(),
): Promise<ConfirmOutcome> {
  if (!token || token.length > MAX_TOKEN_LENGTH) return { kind: "invalid" };
  const tokenHash = hashToken(token);

  const [confirmed] = await db
    .update(newsletterSubscribers)
    .set({
      status: "confirmed",
      confirmedAt: now,
      confirmTokenHash: null,
      confirmTokenExpiresAt: null,
      unsubscribedAt: null,
    })
    .where(
      and(
        eq(newsletterSubscribers.confirmTokenHash, tokenHash),
        eq(newsletterSubscribers.status, "pending"),
        gt(newsletterSubscribers.confirmTokenExpiresAt, now),
      ),
    )
    .returning({
      id: newsletterSubscribers.id,
      email: newsletterSubscribers.email,
      firstName: newsletterSubscribers.firstName,
    });

  if (confirmed) {
    return { kind: "confirmed", subscriberId: confirmed.id, email: confirmed.email, firstName: confirmed.firstName };
  }

  // Tell an out-of-date link apart from one that never existed or was already used.
  const [stale] = await db
    .select({ id: newsletterSubscribers.id })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.confirmTokenHash, tokenHash))
    .limit(1);
  return stale ? { kind: "expired" } : { kind: "invalid" };
}

export type UnsubscribeOutcome = { kind: "unsubscribed" } | { kind: "not_found" };

/** Idempotent: repeating it keeps the original unsubscribe time. */
export async function unsubscribe(
  db: Database,
  subscriberId: string,
  now: Date = new Date(),
): Promise<UnsubscribeOutcome> {
  if (!isUuid(subscriberId)) return { kind: "not_found" };

  const [row] = await db
    .update(newsletterSubscribers)
    .set({
      status: "unsubscribed",
      unsubscribedAt: now,
      confirmTokenHash: null,
      confirmTokenExpiresAt: null,
    })
    .where(and(eq(newsletterSubscribers.id, subscriberId), ne(newsletterSubscribers.status, "unsubscribed")))
    .returning({ id: newsletterSubscribers.id });
  if (row) return { kind: "unsubscribed" };

  const [existing] = await db
    .select({ id: newsletterSubscribers.id })
    .from(newsletterSubscribers)
    .where(eq(newsletterSubscribers.id, subscriberId))
    .limit(1);
  return existing ? { kind: "unsubscribed" } : { kind: "not_found" };
}
