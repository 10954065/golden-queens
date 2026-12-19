export type NavChild = {
  label: string;
  href: string;
  description: string;
};

export type NavLink = {
  label: string;
  href: string;
};

export type NavGroup = {
  title: string;
  links: readonly NavLink[];
};

export type NavItem = {
  label: string;
  href: string;
  children?: readonly NavChild[];
};

/** Primary navigation. Order matches the club brief. */
export const mainNav: readonly NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "Club",
    href: "/club",
    children: [
      { label: "Our Story", href: "/club#story", description: "Why Golden Queens exists and what we are building." },
      { label: "Values", href: "/club#values", description: "Development, education, welfare and unity." },
      { label: "Football Identity", href: "/club/philosophy", description: "Our planned 4-3-3 playing model." },
      { label: "Our Ambitions", href: "/club#ambitions", description: "The long-term vision for the club." },
    ],
  },
  {
    label: "Team",
    href: "/team",
    children: [
      { label: "Squad", href: "/team", description: "Meet the players of Golden Queens." },
      { label: "Technical Team", href: "/team/staff", description: "Coaches, staff and club management." },
    ],
  },
  {
    label: "Fixtures",
    href: "/fixtures",
    children: [
      { label: "Upcoming Fixtures", href: "/fixtures", description: "Confirmed upcoming matches." },
      { label: "Results", href: "/fixtures/results", description: "Confirmed results and match reports." },
      { label: "Tables", href: "/fixtures/tables", description: "Competition tables as supplied by the organisers." },
    ],
  },
  { label: "News", href: "/news" },
  {
    label: "Academy",
    href: "/academy",
    children: [
      { label: "Development Programme", href: "/academy", description: "How we develop young players." },
      { label: "Player Pathway", href: "/academy#pathway", description: "How players progress towards senior football." },
      { label: "Join the Queens", href: "/join", description: "Player enquiries and applications." },
    ],
  },
  { label: "Media", href: "/media" },
  { label: "Partnerships", href: "/partnerships" },
  { label: "Contact", href: "/contact" },
] as const;

export const footerNav: readonly NavGroup[] = [
  {
    title: "The Club",
    links: [
      { label: "Our Story", href: "/club" },
      { label: "Football Identity", href: "/club/philosophy" },
      { label: "Technical Team", href: "/team/staff" },
      { label: "News", href: "/news" },
    ],
  },
  {
    title: "Football",
    links: [
      { label: "Squad", href: "/team" },
      { label: "Fixtures & Results", href: "/fixtures" },
      { label: "Academy", href: "/academy" },
      { label: "Media", href: "/media" },
    ],
  },
  {
    title: "Get Involved",
    links: [
      { label: "Join the Queens", href: "/join" },
      { label: "Partnerships", href: "/partnerships" },
      { label: "Contact", href: "/contact" },
      { label: "Search", href: "/search" },
    ],
  },
];

export const legalNav: readonly NavLink[] = [
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
  { label: "Safeguarding", href: "/safeguarding" },
];
