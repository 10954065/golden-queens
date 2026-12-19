/**
 * Lightweight, privacy-friendly spam protection for public forms: a hidden
 * honeypot field plus a minimum fill time. No third-party CAPTCHA, no
 * tracking. Server-side rate limiting is the second line of defence.
 */

/** A plausible field name that bots tend to fill; humans never see it. */
export const HONEYPOT_FIELD = "website_url";
/** Milliseconds between the form appearing and being submitted. */
export const ELAPSED_FIELD = "form_elapsed_ms";
export const MIN_FILL_MS = 1_500;

export type SubmissionVerdict = { suspected: false } | { suspected: true; reason: "honeypot" | "too_fast" };

export function inspectSubmission(formData: FormData): SubmissionVerdict {
  const honeypot = formData.get(HONEYPOT_FIELD);
  if (typeof honeypot === "string" && honeypot.trim() !== "") {
    return { suspected: true, reason: "honeypot" };
  }

  // Missing timing (JavaScript disabled) is allowed; only an implausibly fast
  // submission is treated as automated.
  const elapsedRaw = formData.get(ELAPSED_FIELD);
  if (typeof elapsedRaw === "string" && elapsedRaw.trim() !== "") {
    const elapsed = Number(elapsedRaw);
    if (Number.isFinite(elapsed) && elapsed >= 0 && elapsed < MIN_FILL_MS) {
      return { suspected: true, reason: "too_fast" };
    }
  }

  return { suspected: false };
}

/**
 * Best-effort client IP for throttling, or null when the request carries none.
 *
 * `x-real-ip` comes first: Vercel sets it, and common proxy setups (e.g. nginx
 * `proxy_set_header X-Real-IP $remote_addr`) overwrite it, whereas they append
 * to `x-forwarded-for`, whose first entry the client controls. Callers must
 * treat null as "unknown" individually — never pool unknown clients into one
 * shared bucket, which would let one abuser lock everyone else out.
 */
export function getClientIp(headers: Headers): string | null {
  const realIp = headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  return headers.get("x-forwarded-for")?.split(",")[0]?.trim() || null;
}
