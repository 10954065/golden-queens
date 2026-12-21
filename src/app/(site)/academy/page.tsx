import { DevelopmentPace } from "@/components/academy/development-pace";
import { ProgrammeAreas } from "@/components/academy/programme-areas";
import { WelfareCommitments } from "@/components/academy/welfare-commitments";
import { Pathway } from "@/components/home/pathway";
import { RecruitmentCta } from "@/components/home/recruitment-cta";
import { OnThisPage, type PageAnchor } from "@/components/sections/on-this-page";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Academy",
  description:
    "The Golden Queens development programme: grassroots football for girls, beginners welcome, with technical, tactical, physical and personal development that is progressive and suited to each player's age and experience.",
  path: "/academy",
});

const anchors: readonly PageAnchor[] = [
  { id: "programme", label: "The programme" },
  { id: "pathway", label: "Pathway" },
  { id: "welfare", label: "Player welfare" },
  { id: "joining", label: "Joining" },
];

/** The development programme. Every statement about the club comes from its official backstory. */
export default function AcademyPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Academy", path: "/academy" }])} />
      <PageHero
        eyebrow="Academy"
        title={["The development", "programme."]}
        photo="group-session"
        crumbs={[{ label: "Academy" }]}
        lead={
          <p>
            Golden Queens places particular emphasis on grassroots football and the development of young female
            players, including beginners.
          </p>
        }
      >
        <OnThisPage anchors={anchors} />
      </PageHero>
      <ProgrammeAreas />
      <DevelopmentPace />
      <Pathway id="pathway" action={{ label: "Start your application", href: "/join" }} />
      <WelfareCommitments />
      <RecruitmentCta id="joining" secondary={{ label: "How applications work", href: "/join#how-it-works" }} />
    </>
  );
}
