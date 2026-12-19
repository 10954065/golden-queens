import { deriveKey, sign, verifySignature } from "@/lib/security/crypto";

/**
 * Newsletter links. Unsubscribe links are HMAC-signed with a dedicated
 * subkey, so a subscriber id alone (e.g. guessed or leaked) cannot be used to
 * unsubscribe someone else.
 */

export const CONFIRM_PATH = "/newsletter/confirm";
export const UNSUBSCRIBE_PATH = "/newsletter/unsubscribe";
/** RFC 8058 one-click endpoint referenced by the List-Unsubscribe header. */
export const ONE_CLICK_UNSUBSCRIBE_PATH = "/api/newsletter/unsubscribe";

const SIGNATURE_CONTEXT = "newsletter-unsubscribe";

export function signUnsubscribe(secret: string, subscriberId: string): string {
  return sign(deriveKey(secret, "unsubscribe"), `${SIGNATURE_CONTEXT}:${subscriberId}`);
}

export function verifyUnsubscribe(secret: string, subscriberId: string, signature: string): boolean {
  if (!subscriberId || !signature) return false;
  return verifySignature(deriveKey(secret, "unsubscribe"), `${SIGNATURE_CONTEXT}:${subscriberId}`, signature);
}

export function buildConfirmUrl(siteUrl: URL, token: string): string {
  const url = new URL(CONFIRM_PATH, siteUrl);
  url.searchParams.set("token", token);
  return url.toString();
}

function buildSignedUrl(path: string, siteUrl: URL, secret: string, subscriberId: string): string {
  const url = new URL(path, siteUrl);
  url.searchParams.set("id", subscriberId);
  url.searchParams.set("sig", signUnsubscribe(secret, subscriberId));
  return url.toString();
}

/** Human-facing page with a confirm button (safe from link scanners). */
export function buildUnsubscribeUrl(siteUrl: URL, secret: string, subscriberId: string): string {
  return buildSignedUrl(UNSUBSCRIBE_PATH, siteUrl, secret, subscriberId);
}

/** Endpoint mail clients POST to for one-click unsubscribe. */
export function buildOneClickUnsubscribeUrl(siteUrl: URL, secret: string, subscriberId: string): string {
  return buildSignedUrl(ONE_CLICK_UNSUBSCRIBE_PATH, siteUrl, secret, subscriberId);
}
