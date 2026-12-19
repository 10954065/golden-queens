/**
 * Minimal, email-client-safe branded layout (tables + inline styles). Every
 * dynamic value must pass through `escapeHtml`; callers only ever inject
 * pre-escaped paragraphs.
 */

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char] ?? char);
}

export interface EmailContent {
  /** Short hidden preview text shown by inbox lists. */
  preheader: string;
  heading: string;
  /** Plain-text paragraphs; escaped here. */
  paragraphs: readonly string[];
  cta?: { label: string; url: string };
  /** Plain-text footnote lines (e.g. why the email was sent); escaped here. */
  footnotes?: readonly string[];
  /** Optional unsubscribe link rendered in the footer. */
  unsubscribeUrl?: string;
}

export interface RenderedEmail {
  html: string;
  text: string;
}

const NAVY = "#07112b";
const GOLD = "#fbc516";
const IVORY = "#fdfbf6";
const MUTED = "#4a4f5c";
const FONT = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export function renderEmail(content: EmailContent): RenderedEmail {
  const paragraphs = content.paragraphs
    .map((p) => `<p style="margin:0 0 16px;font:16px/1.6 ${FONT};color:${NAVY};">${escapeHtml(p)}</p>`)
    .join("");

  const cta = content.cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:28px 0;"><tr><td style="background:${GOLD};border-radius:3px;">
        <a href="${escapeHtml(content.cta.url)}" style="display:inline-block;padding:14px 28px;font:600 13px/1 ${FONT};letter-spacing:0.14em;text-transform:uppercase;color:${NAVY};text-decoration:none;">${escapeHtml(content.cta.label)}</a>
      </td></tr></table>
      <p style="margin:0 0 16px;font:13px/1.6 ${FONT};color:${MUTED};">If the button does not work, copy this link into your browser:<br><a href="${escapeHtml(content.cta.url)}" style="color:${NAVY};word-break:break-all;">${escapeHtml(content.cta.url)}</a></p>`
    : "";

  const footnotes = (content.footnotes ?? [])
    .map((line) => `<p style="margin:0 0 8px;font:12px/1.6 ${FONT};color:${MUTED};">${escapeHtml(line)}</p>`)
    .join("");

  const unsubscribe = content.unsubscribeUrl
    ? `<p style="margin:8px 0 0;font:12px/1.6 ${FONT};color:${MUTED};"><a href="${escapeHtml(content.unsubscribeUrl)}" style="color:${MUTED};">Unsubscribe</a></p>`
    : "";

  const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(content.heading)}</title></head>
<body style="margin:0;padding:0;background:${IVORY};">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${escapeHtml(content.preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${IVORY};"><tr><td align="center" style="padding:32px 16px;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-top:4px solid ${GOLD};">
    <tr><td style="background:${NAVY};padding:24px 32px;">
      <p style="margin:0;font:800 15px/1 ${FONT};letter-spacing:0.08em;text-transform:uppercase;color:${IVORY};">Golden Queens</p>
      <p style="margin:6px 0 0;font:600 10px/1 ${FONT};letter-spacing:0.3em;text-transform:uppercase;color:${GOLD};">Sporting Club · Stronger! Together!</p>
    </td></tr>
    <tr><td style="padding:32px;">
      <h1 style="margin:0 0 20px;font:800 24px/1.2 ${FONT};color:${NAVY};">${escapeHtml(content.heading)}</h1>
      ${paragraphs}${cta}
    </td></tr>
    <tr><td style="padding:20px 32px;border-top:1px solid #e4e5e9;">${footnotes}
      <p style="margin:0;font:12px/1.6 ${FONT};color:${MUTED};">Golden Queens Sporting Club · Tuba Astro Turf, Greater Accra, Ghana</p>${unsubscribe}
    </td></tr>
  </table>
</td></tr></table>
</body></html>`;

  const textParts = [
    content.heading,
    "",
    ...content.paragraphs.flatMap((p) => [p, ""]),
    ...(content.cta ? [`${content.cta.label}: ${content.cta.url}`, ""] : []),
    ...(content.footnotes ?? []),
    "",
    "Golden Queens Sporting Club · Tuba Astro Turf, Greater Accra, Ghana",
    ...(content.unsubscribeUrl ? [`Unsubscribe: ${content.unsubscribeUrl}`] : []),
  ];

  return { html, text: textParts.join("\n").trim() };
}
