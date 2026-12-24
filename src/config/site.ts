/**
 * Confirmed club identity. Every value here comes from the official backstory
 * (Golden_Queens_SC_Backstory.docx). Contact details, social accounts and other
 * unconfirmed information live in the database (Admin → Settings) instead, so
 * the club can add them without a code change.
 */
export const siteConfig = {
  name: "Golden Queens Sporting Club",
  shortName: "Golden Queens SC",
  abbreviation: "GQ",
  motto: "Stronger! Together!",
  founded: 2026,
  location: {
    venue: "Tuba Astro Turf",
    region: "Greater Accra",
    country: "Ghana",
  },
  tagline: "Built to rise. United to win.",
  description:
    "Golden Queens Sporting Club is a grassroots women's football club based at Tuba Astro Turf, Greater Accra, developing confident footballers and well-rounded young women through football, education and player welfare.",
  keywords: [
    "Golden Queens Sporting Club",
    "Golden Queens SC",
    "women's football Ghana",
    "girls football Accra",
    "female football development Ghana",
    "grassroots women's football Ghana",
    "Tuba Astro Turf",
  ],
  values: [
    {
      key: "development",
      title: "Development",
      statement: "Building players patiently through strong foundations and continuous learning.",
    },
    {
      key: "education",
      title: "Education",
      statement: "Encouraging growth and opportunity beyond the football pitch.",
    },
    {
      key: "welfare",
      title: "Welfare",
      statement: "Promoting a safe, supportive environment where players are valued and cared for.",
    },
    {
      key: "unity",
      title: "Unity",
      statement: "Bringing players, coaches, families and partners together around a shared purpose.",
    },
  ],
  /** Built this website and sponsors the club, as confirmed by the club in December 2026. */
  credit: {
    name: "Sunleon Router Enterprise",
    url: "https://www.sunleonrouterenterprise.com/",
  },
} as const;

export type ClubValue = (typeof siteConfig.values)[number];

/** Canonical origin for metadata, sitemaps and share links. */
export function getSiteUrl(): URL {
  const raw = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3100";
  try {
    return new URL(raw);
  } catch {
    return new URL("http://localhost:3100");
  }
}

export const locationLabel = `${siteConfig.location.venue}, ${siteConfig.location.region}, ${siteConfig.location.country}`;
