import { ClubAmbitions } from "@/components/club/club-ambitions";
import { ClubCommunity } from "@/components/club/club-community";
import { ClubStory } from "@/components/club/club-story";
import { ClubTimeline } from "@/components/club/club-timeline";
import { ClubValues } from "@/components/club/club-values";
import { DevelopmentFocus } from "@/components/club/development-focus";
import { IdentityTeaser } from "@/components/club/identity-teaser";
import { MissionVision } from "@/components/club/mission-vision";
import { RecruitmentCta } from "@/components/home/recruitment-cta";
import { OnThisPage, type PageAnchor } from "@/components/sections/on-this-page";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { siteConfig } from "@/config/site";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "The Club",
  description:
    "The story, mission, vision and values of Golden Queens Sporting Club, a women's football club founded in 2026 and based at Tuba Astro Turf, Greater Accra, Ghana.",
  path: "/club",
});

const anchors: readonly PageAnchor[] = [
  { id: "story", label: "Our story" },
  { id: "mission", label: "Mission & vision" },
  { id: "values", label: "Values" },
  { id: "development", label: "Development" },
  { id: "identity", label: "Football identity" },
  { id: "journey", label: "Our journey" },
  { id: "ambitions", label: "Ambitions" },
  { id: "community", label: "Community" },
];

/** About Golden Queens: every statement comes from the club's official backstory. */
export default function ClubPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "The Club", path: "/club" }])} />
      <PageHero
        eyebrow={`The Club · Est. ${siteConfig.founded}`}
        title={["Built on", "belief."]}
        photo="squad-lineup"
        crumbs={[{ label: "The Club" }]}
        lead={
          <p>
            Golden Queens Sporting Club was established in {siteConfig.founded} with a clear belief: girls deserve
            the opportunity, structure and support to grow into confident footballers and well-rounded young women.
          </p>
        }
      >
        <OnThisPage anchors={anchors} />
      </PageHero>
      <ClubStory />
      <MissionVision />
      <ClubValues />
      <DevelopmentFocus />
      <IdentityTeaser />
      <ClubTimeline />
      <ClubAmbitions />
      <ClubCommunity />
      <RecruitmentCta />
    </>
  );
}
