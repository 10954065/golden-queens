import { siteConfig } from "@/config/site";

export interface SponsorLogo {
  /** A PNG in public/sponsors, shown beside the sponsor's name. */
  src: string;
  width: number;
  height: number;
}

export interface Sponsor {
  name: string;
  url: string;
  /** How the club describes the relationship. */
  role: string;
  /** What the sponsor does for the club, as the club confirmed it. */
  support: string;
  logo: SponsorLogo;
  /** In the sponsor's own words, from its website. */
  summary: string;
  tagline: string;
  services: readonly string[];
}

/**
 * Sponsors the club has confirmed. Add one only once the club confirms it:
 * the site never names a sponsor, or shows a logo, that has not been agreed.
 */
export const sponsors: readonly Sponsor[] = [
  {
    name: siteConfig.credit.name,
    url: siteConfig.credit.url,
    role: "Club sponsor",
    support: "Sunleon Router Enterprise sponsors Golden Queens, and designed and built this website for the club.",
    logo: { src: "/sponsors/sunleon-router-enterprise.png", width: 533, height: 360 },
    summary:
      "Sunleon Router Enterprise designs and builds mobile apps and websites for businesses across Ghana and internationally. Complete delivery: design, build, deploy, support.",
    tagline: "Built in Ghana, delivered worldwide.",
    services: ["Mobile apps", "Websites", "Web platforms"],
  },
];
