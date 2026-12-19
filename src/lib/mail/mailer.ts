import "server-only";
import { getServerEnv } from "@/lib/env";

/**
 * Transactional email through Resend's REST API (no SDK dependency).
 *
 * Without RESEND_API_KEY nothing is sent: in development the message is
 * written to the server log so flows can be tested locally; elsewhere the
 * call reports `not_configured` so callers can tell the user honestly.
 */

const RESEND_ENDPOINT = "https://api.resend.com/emails";
const USER_AGENT = "golden-queens-sc-website/1.0";
const REQUEST_TIMEOUT_MS = 10_000;
const MAX_IDEMPOTENCY_KEY_LENGTH = 256;
const MAX_ERROR_DETAIL_LENGTH = 300;

export interface MailMessage {
  to: string;
  subject: string;
  html: string;
  text: string;
  headers?: Readonly<Record<string, string>>;
  /** De-duplicates retries of the same logical email for 24 hours. */
  idempotencyKey?: string;
}

export type MailResult =
  | { status: "sent"; id: string }
  | { status: "logged" }
  | { status: "skipped"; reason: "not_configured" }
  | { status: "failed"; error: string };

export interface MailConfig {
  apiKey?: string;
  from?: string;
  nodeEnv: "development" | "test" | "production";
}

export interface Mailer {
  send(message: MailMessage): Promise<MailResult>;
}

type FetchLike = (input: string, init: RequestInit) => Promise<Response>;

export function mailConfigFromEnv(): MailConfig {
  const env = getServerEnv();
  // The env schema defaults an unset NODE_ENV to "development" (handy for
  // scripts), but development mode prints whole emails — confirmation tokens
  // included — to the log. That must be an explicit choice, so an unset
  // NODE_ENV counts as production here.
  const nodeEnv = process.env.NODE_ENV ? env.NODE_ENV : "production";
  return { apiKey: env.RESEND_API_KEY, from: env.MAIL_FROM, nodeEnv };
}

export function isMailConfigured(config: MailConfig): boolean {
  return Boolean(config.apiKey && config.from);
}

export function createMailer(config: MailConfig, fetchImpl: FetchLike = fetch): Mailer {
  return {
    async send(message) {
      if (!config.apiKey || !config.from) {
        if (config.nodeEnv === "development") {
          console.info(
            `[mail] RESEND_API_KEY/MAIL_FROM not set — email not sent.\n  To: ${message.to}\n  Subject: ${message.subject}\n\n${message.text}\n`,
          );
          return { status: "logged" };
        }
        return { status: "skipped", reason: "not_configured" };
      }

      const headers: Record<string, string> = {
        Authorization: `Bearer ${config.apiKey}`,
        "Content-Type": "application/json",
        "User-Agent": USER_AGENT,
      };
      if (message.idempotencyKey) {
        headers["Idempotency-Key"] = message.idempotencyKey.slice(0, MAX_IDEMPOTENCY_KEY_LENGTH);
      }

      try {
        const response = await fetchImpl(RESEND_ENDPOINT, {
          method: "POST",
          headers,
          body: JSON.stringify({
            from: config.from,
            to: [message.to],
            subject: message.subject,
            html: message.html,
            text: message.text,
            headers: message.headers,
          }),
          signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
        });

        if (!response.ok) {
          // The body explains the failure (e.g. an unverified domain); it never echoes the key.
          const detail = (await response.text().catch(() => "")).slice(0, MAX_ERROR_DETAIL_LENGTH);
          return { status: "failed", error: `Resend responded ${response.status}: ${detail}` };
        }

        const payload = (await response.json().catch(() => null)) as { id?: unknown } | null;
        if (!payload || typeof payload.id !== "string") {
          return { status: "failed", error: "Resend response did not include an email id" };
        }
        return { status: "sent", id: payload.id };
      } catch (error) {
        return { status: "failed", error: error instanceof Error ? error.message : "Unknown mail error" };
      }
    },
  };
}

/** The application mailer, configured from the environment. */
export function getMailer(): Mailer {
  return createMailer(mailConfigFromEnv());
}
