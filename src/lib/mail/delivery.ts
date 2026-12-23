import type { MailResult } from "./mailer";

/*
 * Pure helpers for the emails the public forms send. Kept apart from the
 * mailer so handlers and their tests need no server-only import.
 */

const GMAIL_DOMAINS = new Set(["gmail.com", "googlemail.com"]);

/** One key per inbox: "+tag" suffixes are dropped, and so are the dots Gmail ignores. */
export function mailboxKey(email: string): string {
  const address = email.trim().toLowerCase();
  const at = address.lastIndexOf("@");
  const domain = address.slice(at + 1);
  const local = address.slice(0, at).split("+")[0] ?? "";
  return GMAIL_DOMAINS.has(domain) ? `${local.replaceAll(".", "")}@gmail.com` : `${local}@${domain}`;
}

/** "Resend responded 422", without the provider's detail, which may quote the address; null when delivered. */
export function describeMailFailure(result: MailResult): string | null {
  if (result.status === "failed") return result.error.split(":")[0] ?? "failed";
  if (result.status === "skipped") return result.reason;
  return null;
}
