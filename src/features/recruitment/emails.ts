import type { MailMessage } from "@/lib/mail/mailer";
import { renderEmail } from "@/lib/mail/template";

type EmailWithoutRecipient = Omit<MailMessage, "to">;

/*
 * Neither email names the player or repeats anything typed into the form.
 * The acknowledgement goes to an address nobody has verified, so it must be
 * useless to anyone entering someone else's address; the club notification
 * points staff to the admin area, where applications are stored securely,
 * rather than copying personal data into an inbox.
 */

export function applicationAcknowledgementEmail(params: { reference: string; siteUrl: string }): EmailWithoutRecipient {
  const { html, text } = renderEmail({
    preheader: `Application ${params.reference} has reached Golden Queens SC.`,
    heading: "Application received",
    paragraphs: [
      "Hello,",
      `Thank you for applying to Golden Queens Sporting Club. The application reference is ${params.reference}. Please quote it if you contact the club about this application.`,
      "The club reads every application. If there is a suitable place, we will contact you using the details you gave us to arrange the next step.",
      "Submitting an application does not guarantee selection.",
    ],
    cta: { label: "About the development programme", url: new URL("/academy", params.siteUrl).toString() },
    footnotes: [
      "You are receiving this email because this address was given in a player application on the Golden Queens SC website.",
      "If you did not make this application, you can ignore this email.",
    ],
  });
  return { subject: `Your Golden Queens SC application (${params.reference})`, html, text };
}

export function newApplicationNotificationEmail(params: {
  reference: string;
  completedByGuardian: boolean;
  receivedAt: string;
  siteUrl: string;
}): EmailWithoutRecipient {
  const { html, text } = renderEmail({
    preheader: `New player application ${params.reference}.`,
    heading: "New player application",
    paragraphs: [
      `A new player application has been submitted through the website: reference ${params.reference}, received ${params.receivedAt} (Ghana time).`,
      params.completedByGuardian
        ? "It was completed by a parent or guardian, so the player is under 18."
        : "It was completed by the player herself (aged 18 or over).",
      "Personal details are not included in this email. Sign in to the club admin area to review the application.",
    ],
    cta: { label: "Open the admin area", url: new URL("/admin", params.siteUrl).toString() },
    footnotes: ["Sent to the club inbox set in CLUB_INBOX_EMAIL."],
  });
  return { subject: `New player application ${params.reference}`, html, text };
}
