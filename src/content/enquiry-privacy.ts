import type { NoticeSection } from "./academy";

/*
 * Privacy notices for the contact form and the partnership enquiry form.
 * Both forms store the same kinds of data in the same way, so one notice
 * is written once and worded for each form.
 */

function enquiryNotice(params: {
  what: "message" | "enquiry";
  collected: string;
  purpose: string;
  staff: string;
}): readonly NoticeSection[] {
  const { what } = params;
  return [
    { title: "What we collect", paragraphs: [params.collected] },
    {
      title: "Why we collect it",
      paragraphs: [`${params.purpose} It is not used for marketing: the club newsletter is a separate sign-up.`],
    },
    {
      title: "Who can see it",
      paragraphs: [
        `Only ${params.staff}, through the club's private admin area. ${what === "message" ? "Messages" : "Enquiries"} are never published on this website and are not shared outside the club.`,
      ],
    },
    {
      title: "How long we keep it",
      paragraphs: [
        `Only as long as the club needs it to deal with your ${what}. You can ask for it to be deleted at any time.`,
      ],
    },
    {
      title: "Your choices",
      paragraphs: [
        `You can ask to see, correct or delete your ${what} at any time. Quote its reference when you contact the club.`,
      ],
    },
    {
      title: "How it is protected",
      paragraphs: [
        `The form is sent over an encrypted connection and checked for automated spam. We do not store your IP address. The ${what} keeps a scrambled code made from it, which cannot be turned back into the address and is made differently each day, so it is used only to spot abuse.`,
        "To stop repeat submissions, a scrambled form of your email address is also kept for about a day.",
        `Emails about your ${what} carry its reference only, never what you wrote.`,
      ],
    },
  ];
}

export const contactPrivacyNotice = enquiryNotice({
  what: "message",
  collected:
    "Your name, email address and phone number if you give one, the topic you choose and your message. Please do not include medical or other sensitive details about a player.",
  purpose: "To read your message and reply to it.",
  staff: "club staff who answer messages",
});

export const partnershipPrivacyNotice = enquiryNotice({
  what: "enquiry",
  collected:
    "Your name and contact details, your role and organisation if you give them, the ways you would like to work with the club and what you would like to discuss.",
  purpose: "To reply to your enquiry and to discuss a possible partnership with you.",
  staff: "club staff who handle partnerships",
});
