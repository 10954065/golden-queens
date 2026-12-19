/**
 * The six news categories named in the club brief. Seeded into the database
 * (npm run db:seed) and editable from Admin → News afterwards.
 */
export const NEWS_CATEGORIES = [
  {
    slug: "club-news",
    name: "Club News",
    description: "Updates from Golden Queens Sporting Club.",
  },
  {
    slug: "match-reports",
    name: "Match Reports",
    description: "Reports and reflections from confirmed matches.",
  },
  {
    slug: "announcements",
    name: "Announcements",
    description: "Official notices, trials and key dates.",
  },
  {
    slug: "player-development",
    name: "Player Development",
    description: "Training, education and growth on and off the pitch.",
  },
  {
    slug: "community",
    name: "Community",
    description: "The club's work with families, schools and the local community.",
  },
  {
    slug: "partnerships",
    name: "Partnerships",
    description: "News about organisations supporting the club.",
  },
] as const;

export type NewsCategorySlug = (typeof NEWS_CATEGORIES)[number]["slug"];
