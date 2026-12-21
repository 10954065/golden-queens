/**
 * Copy for the development programme (/academy) and player applications
 * (/join). Sentences about the club come from the official backstory
 * (assets-source/Golden_Queens_SC_Backstory.docx), in its own words where
 * possible. Sentences about applications describe how this website handles
 * them. Nothing here states an age group, session schedule, fee, coaching
 * qualification or facility the club has not confirmed: add those only once
 * the club does.
 *
 * Club decisions still to confirm before launch (see docs/DATABASE.md):
 * how long applications are kept, and who the welfare contact is.
 */

export type ProgrammeAreaKey =
  | "grassroots"
  | "beginners"
  | "technical"
  | "tactical"
  | "physical"
  | "communication"
  | "teamwork"
  | "education"
  | "welfare"
  | "growth";

export interface ProgrammeArea {
  key: ProgrammeAreaKey;
  title: string;
  body: string;
}

export interface ProgrammeGroup {
  title: string;
  summary: string;
  areas: readonly ProgrammeArea[];
}

/** The ten areas of the development programme, grouped the way the backstory describes the game. */
export const programmeGroups: readonly ProgrammeGroup[] = [
  {
    title: "Foundations",
    summary: "Where every player starts, whatever her experience.",
    areas: [
      {
        key: "grassroots",
        title: "Grassroots football",
        body: "Golden Queens places particular emphasis on grassroots football. The approach is to establish strong foundations before progressing to more demanding levels of training and competition.",
      },
      {
        key: "beginners",
        title: "Beginner development",
        body: "Beginners are welcome. Players learn the game properly in a safe, encouraging environment and develop healthy habits from the start.",
      },
    ],
  },
  {
    title: "On the pitch",
    summary: "The technical, tactical and physical elements of the game.",
    areas: [
      {
        key: "technical",
        title: "Technical training",
        body: "Technical quality, coordination and movement are important parts of the learning process.",
      },
      {
        key: "tactical",
        title: "Tactical development",
        body: "Coaching moves from simple principles to more complex team behaviours, so players understand the game, recognise situations and make intelligent decisions.",
      },
      {
        key: "physical",
        title: "Physical preparation",
        body: "Physical preparation is approached progressively and responsibly, with the needs and development of young female footballers in mind.",
      },
    ],
  },
  {
    title: "Together",
    summary: "The social side of the game.",
    areas: [
      {
        key: "communication",
        title: "Communication",
        body: "Communication is part of the learning process, so players work together with confidence.",
      },
      {
        key: "teamwork",
        title: "Teamwork",
        body: "Teamwork and discipline are part of every player's learning. Every player matters, and every contribution counts.",
      },
    ],
  },
  {
    title: "Beyond football",
    summary: "Growth and opportunity off the pitch.",
    areas: [
      {
        key: "education",
        title: "Education",
        body: "Football and education are central to the club's purpose. Players are encouraged to value education, character and responsibility alongside their football.",
      },
      {
        key: "welfare",
        title: "Player welfare",
        body: "Player welfare is treated as an essential part of the journey, so young players feel safe, valued and supported.",
      },
      {
        key: "growth",
        title: "Personal growth",
        body: "Girls deserve the opportunity, structure and support to grow into confident footballers and well-rounded young women.",
      },
    ],
  },
];

export interface Principle {
  title: string;
  body: string;
}

/** "Structured and progressive… with attention to their age, experience and individual development." */
export const developmentPrinciples: readonly Principle[] = [
  {
    title: "Foundations first",
    body: "Strong foundations come before more demanding levels of training and competition.",
  },
  {
    title: "Matched to each player",
    body: "Players are introduced to the game with attention to their age, experience and individual development.",
  },
  {
    title: "Simple to complex",
    body: "Coaching moves from simple principles to more complex team behaviours.",
  },
];

export type WelfareKey = "safe" | "families" | "privacy" | "care";

export interface WelfareCommitment {
  key: WelfareKey;
  title: string;
  body: string;
}

export const welfareIntro =
  "The objective is to provide more than a place to train: it is to build an environment in which young players feel safe, valued, supported and motivated to improve.";

export const welfareCommitments: readonly WelfareCommitment[] = [
  {
    key: "safe",
    title: "A safe, supportive environment",
    body: "Player welfare and personal growth are treated as essential parts of the journey, alongside the football.",
  },
  {
    key: "families",
    title: "Families involved",
    body: "Players under 18 apply with a parent or guardian, who gives consent and is the club's contact. Unity means players, coaches, families and partners sharing the same purpose.",
  },
  {
    key: "privacy",
    title: "Privacy protected",
    body: "Application details are seen only by club staff who handle applications, and are never published. Player profiles and photographs appear on this website only with recorded consent.",
  },
  {
    key: "care",
    title: "Care off the pitch",
    body: "Golden Queens has been working to create a supportive team environment, including accommodation and day-to-day care arrangements for players in its development programme.",
  },
];

/* ---------- /join ---------- */

export const applicationSteps: readonly Principle[] = [
  {
    title: "Complete the form",
    body: "One form per player, with questions about the player, her football and who to contact. Players under 18 apply with a parent or guardian.",
  },
  {
    title: "The club reads it",
    body: "Every application is read, with the player's age and experience in mind.",
  },
  {
    title: "We contact you",
    body: "If there is a suitable place, we contact you using the details you gave us to arrange the next step.",
  },
];

export const applicationNotes: readonly Principle[] = [
  {
    title: "Beginners welcome",
    body: "No experience is needed. The club places particular emphasis on grassroots football and beginners.",
  },
  {
    title: "Under 18",
    body: "A parent or guardian completes the form, gives consent and is our contact.",
  },
  {
    title: "Private",
    body: "Only club staff who handle applications see the details. Nothing is published.",
  },
];

/** What to have ready before starting the form. */
export const applicationChecklist = [
  "The player's date of birth",
  "A phone number: the player's own if she is 18 or over, otherwise her parent or guardian's",
  "An email address, if you would like the reference by email",
] as const;

export interface NoticeSection {
  title: string;
  paragraphs: readonly string[];
}

/** The privacy notice shown with the application form. */
export const applicantPrivacyNotice: readonly NoticeSection[] = [
  {
    title: "What we collect",
    paragraphs: [
      "The answers in the application form: the player's name, date of birth and home area, her football background, and the contact details of whoever completes the form.",
      "For players under 18 we collect a parent or guardian's contact details, not the child's own. We do not ask for medical information at this stage.",
    ],
  },
  {
    title: "Why we collect it",
    paragraphs: [
      "To consider the application, to contact you about it and to plan the club's development programme. It is not used for marketing: the club newsletter is a separate sign-up.",
    ],
  },
  {
    title: "Who can see it",
    paragraphs: [
      "Only club staff who handle applications, through the club's private admin area. Applications are never published on this website and are not shared outside the club.",
    ],
  },
  {
    title: "How long we keep it",
    paragraphs: [
      "Only as long as the club needs it to consider the application and plan the programme. You can ask for an application to be deleted at any time.",
    ],
  },
  {
    title: "Your choices",
    paragraphs: [
      "You can ask to see, correct or withdraw an application at any time. Quote the application reference when you contact the club.",
    ],
  },
  {
    title: "How it is protected",
    paragraphs: [
      "The form is sent over an encrypted connection and checked for automated spam. We do not store your IP address. The application keeps a scrambled code made from it, which cannot be turned back into the address and is made differently each day, so it is used only to spot abuse.",
      "To stop repeat submissions, a scrambled form of the contact phone number and email address is also kept for up to 24 hours.",
      "Emails about an application carry its reference only, never the player's details.",
    ],
  },
];
