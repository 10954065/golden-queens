import type { ContactTopic } from "@/features/enquiries/options";

/*
 * Copy for the contact page (/contact). The club's contact details, social
 * accounts and verified location are not here: they come from Admin, Settings,
 * and the page shows a clearly marked placeholder until each is confirmed.
 */

const MEDIA_TOPIC: ContactTopic = "media";

export type ContactRouteKey = "joining" | "partnership" | "media" | "general";

export interface ContactRoute {
  key: ContactRouteKey;
  title: string;
  body: string;
  href: string;
  linkLabel: string;
}

/** Where each kind of enquiry is best sent. */
export const contactRoutes: readonly ContactRoute[] = [
  {
    key: "joining",
    title: "Joining the club",
    body: "Girls who would like to play, and parents or guardians applying for them, can apply through the player application. Beginners are welcome.",
    href: "/join",
    linkLabel: "Apply to join",
  },
  {
    key: "partnership",
    title: "Partnerships and sponsorship",
    body: "Businesses, organisations, institutions and individuals who would like to support the club.",
    href: "/partnerships#enquire",
    linkLabel: "Make a partnership enquiry",
  },
  {
    key: "media",
    title: "Photos, media and press",
    body: "Press questions, photo and video requests, or asking for an image to be removed.",
    href: `/contact?topic=${MEDIA_TOPIC}#contact-form`,
    linkLabel: "Message about media",
  },
  {
    key: "general",
    title: "Anything else",
    body: "Questions about the club, the programme or how to get involved.",
    href: "/contact#contact-form",
    linkLabel: "Send a message",
  },
];

/** Shown beside the contact form. */
export const contactFormNotes = [
  "Choose the topic that fits best, so the club can deal with your message properly.",
  "Players under 18 should ask a parent or guardian to write, or to help.",
  "Please do not include medical details or other sensitive information.",
] as const;

/** Clearly identified placeholders, shown until the club confirms each detail. */
export const contactPlaceholders = {
  details:
    "The club's email address and phone number will be published here once they are confirmed. Until then, the form on this page reaches the club directly.",
  socials: "The club's official social media accounts will be listed here once they are confirmed.",
  map: "A map will be added here once the exact location of the ground is confirmed.",
} as const;
