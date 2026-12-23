import "server-only";
import { headers } from "next/headers";
import { getSiteUrl } from "@/config/site";
import { getDb, isDatabaseConfigured, type Database } from "@/db/client";
import { getServerEnv } from "@/lib/env";
import { getMailer, type Mailer } from "@/lib/mail/mailer";
import { getClientIp } from "@/lib/security/form-guard";

/** What every public form handler needs from the running server. */
export interface FormDeps {
  db: Database;
  /** AUTH_SECRET: keys the hashes used for throttling. */
  secret: string;
  siteUrl: URL;
  mailer: Mailer;
  /** CLUB_INBOX_EMAIL; null when not configured. */
  clubInbox: string | null;
  clientIp: string | null;
}

/** The real dependencies for a form submission, or null when the database or secret is not configured. */
export async function resolveFormDeps(): Promise<FormDeps | null> {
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
