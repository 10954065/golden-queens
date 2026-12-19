import type { MailMessage } from "@/lib/mail/mailer";
import { renderEmail } from "@/lib/mail/template";

type EmailWithoutRecipient = Omit<MailMessage, "to">;

function greeting(firstName?: string | null): string {
  return firstName ? `Hello ${firstName},` : "Hello,";
}

export function confirmationEmail(params: { firstName?: string | null; confirmUrl: string }): EmailWithoutRecipient {
  const { html, text } = renderEmail({
    preheader: "One more step to receive news from Golden Queens SC.",
    heading: "Confirm your subscription",
    paragraphs: [
      greeting(params.firstName),
      "Thank you for signing up for news from Golden Queens Sporting Club. Please confirm your email address so we know it is really you.",
      "The link below is valid for 48 hours.",
    ],
    cta: { label: "Confirm subscription", url: params.confirmUrl },
    footnotes: [
      "You are receiving this email because this address was entered in the newsletter form on the Golden Queens SC website.",
      "If that was not you, simply ignore this email — you will not be subscribed.",
    ],
  });
  return { subject: "Confirm your Golden Queens SC newsletter subscription", html, text };
}

export function welcomeEmail(params: {
  firstName?: string | null;
  unsubscribeUrl: string;
  oneClickUnsubscribeUrl: string;
  siteUrl: string;
}): EmailWithoutRecipient {
  const { html, text } = renderEmail({
    preheader: "You are now subscribed to Golden Queens SC news.",
    heading: "Welcome to the Queens",
    paragraphs: [
      greeting(params.firstName),
      "Your subscription is confirmed. We will share club news, announcements and stories from our development programme as the club grows.",
      "Stronger! Together!",
    ],
    cta: { label: "Visit the club website", url: params.siteUrl },
    footnotes: ["You can unsubscribe at any time using the link below."],
    unsubscribeUrl: params.unsubscribeUrl,
  });
  return {
    subject: "Welcome to Golden Queens SC news",
    html,
    text,
    headers: {
      "List-Unsubscribe": `<${params.oneClickUnsubscribeUrl}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}
