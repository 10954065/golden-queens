/**
 * The six news categories named in the club brief. Seeded into the database
 * (npm run db:seed) and editable from Admin → News afterwards. Descriptions
 * appear on the category pages, so they describe what a category covers and
 * never claim activity the club has not confirmed. The seed never overwrites
 * an existing row: change wording in a migration (see 0007).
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
    description: "Official notices and key dates.",
  },
  {
    slug: "player-development",
    name: "Player Development",
    description: "Training, education and growth on and off the pitch.",
  },
  {
    slug: "community",
    name: "Community",
    description: "Golden Queens with players' families, partners and the wider community.",
  },
  {
    slug: "partnerships",
    name: "Partnerships",
    description: "News about partnerships with the club.",
  },
] as const;

export type NewsCategorySlug = (typeof NEWS_CATEGORIES)[number]["slug"];
