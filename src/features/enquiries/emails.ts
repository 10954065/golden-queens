import { choiceLabel } from "@/lib/forms/fields";
import type { MailMessage } from "@/lib/mail/mailer";
import { renderEmail } from "@/lib/mail/template";
import { CONTACT_TOPICS, PARTNER_TYPES, PARTNERSHIP_INTERESTS, type ContactTopic, type PartnershipInterest, type PartnerType } from "./options";

type EmailWithoutRecipient = Omit<MailMessage, "to">;

/*
 * No email repeats anything typed into a form. An acknowledgement goes to an
 * address nobody has verified, so it carries only the reference and must be
 * useless to anyone entering someone else's address. A club notification
 * names the choices made on the form (a topic, a kind of partner) and points
 * staff to the admin area, rather than copying personal details or a message
 * into an inbox.
 */

const RECEIVED_NOTE = "Personal details and the message itself are not included in this email.";

function acknowledgement(params: {
  reference: string;
  siteUrl: string;
  what: "message" | "enquiry";
  thanks: string;
  form: string;
  cta: { label: string; path: string };
}): EmailWithoutRecipient {
  const { html, text } = renderEmail({
    preheader: `Your ${params.what} ${params.reference} has reached Golden Queens SC.`,
    heading: params.what === "message" ? "Message received" : "Enquiry received",
    paragraphs: [
      "Hello,",
      `${params.thanks} The reference is ${params.reference}. Please quote it if you contact the club about this ${params.what}.`,
      `The club reads every ${params.what} and replies to the email address given in the form.`,
    ],
    cta: { label: params.cta.label, url: new URL(params.cta.path, params.siteUrl).toString() },
    footnotes: [
      `You are receiving this email because this address was given in ${params.form} on the Golden Queens SC website.`,
      `If you did not send this ${params.what}, you can ignore this email.`,
    ],
  });
  return { subject: `Your ${params.what} to Golden Queens SC (${params.reference})`, html, text };
}

export function contactAcknowledgementEmail(params: { reference: string; siteUrl: string }): EmailWithoutRecipient {
  return acknowledgement({
    ...params,
    what: "message",
    thanks: "Thank you for contacting Golden Queens Sporting Club.",
    form: "the contact form",
    cta: { label: "Visit the club website", path: "/" },
  });
}

export function partnershipAcknowledgementEmail(params: { reference: string; siteUrl: string }): EmailWithoutRecipient {
  return acknowledgement({
    ...params,
    what: "enquiry",
    thanks: "Thank you for your interest in partnering with Golden Queens Sporting Club.",
    form: "a partnership enquiry",
    cta: { label: "Partnering with Golden Queens", path: "/partnerships" },
  });
}

function notification(params: {
  reference: string;
  receivedAt: string;
  siteUrl: string;
  title: string;
  source: string;
  details: readonly string[];
}): EmailWithoutRecipient {
  const { html, text } = renderEmail({
    preheader: `${params.title} ${params.reference}.`,
    heading: params.title,
    paragraphs: [
      `A new ${params.source} has been sent through the website: reference ${params.reference}, received ${params.receivedAt} (Ghana time).`,
      ...params.details,
      `${RECEIVED_NOTE} Sign in to the club admin area to read it and reply.`,
    ],
    cta: { label: "Open the admin area", url: new URL("/admin", params.siteUrl).toString() },
    footnotes: ["Sent to the club inbox set in CLUB_INBOX_EMAIL."],
  });
  return { subject: `${params.title} ${params.reference}`, html, text };
}

export function newContactMessageNotificationEmail(params: {
  reference: string;
  topic: ContactTopic;
  receivedAt: string;
  siteUrl: string;
}): EmailWithoutRecipient {
  return notification({
    ...params,
    title: "New contact message",
    source: "contact message",
    details: [`Topic: ${choiceLabel(CONTACT_TOPICS, params.topic) ?? params.topic}.`],
  });
}

export function newPartnershipEnquiryNotificationEmail(params: {
  reference: string;
  partnerType: PartnerType;
  interests: readonly PartnershipInterest[];
  receivedAt: string;
  siteUrl: string;
}): EmailWithoutRecipient {
  const interests = params.interests.map((interest) => choiceLabel(PARTNERSHIP_INTERESTS, interest) ?? interest);
  return notification({
    ...params,
    title: "New partnership enquiry",
    source: "partnership enquiry",
    details: [
      `From: ${choiceLabel(PARTNER_TYPES, params.partnerType) ?? params.partnerType}.`,
      `Interested in: ${interests.join(", ")}.`,
    ],
  });
}
