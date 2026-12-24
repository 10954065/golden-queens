import { Suspense } from "react";
import { cn } from "cn";
import { BrandIntro } from "@/components/home/brand-intro";
import { Community } from "@/components/home/community";
import { HomeHero } from "@/components/home/home-hero";
import { IdentitySection } from "@/components/home/identity-section";
import { LatestNews } from "@/components/home/latest-news";
import { MatchCentre } from "@/components/home/match-centre";
import { Pathway } from "@/components/home/pathway";
import { Pillars } from "@/components/home/pillars";
import { RecruitmentCta } from "@/components/home/recruitment-cta";
import { SponsorSpotlight } from "@/components/home/sponsor-spotlight";
import { SquadSpotlight } from "@/components/home/squad-spotlight";
import { Skeleton } from "@/components/ui/skeleton";

/** Placeholder with the section's footprint, so streaming in causes no layout jump. */
function SectionFallback({ tone }: { tone: "light" | "dark" }) {
  return (
    <div
      aria-hidden
      className={cn("py-section", tone === "dark" ? "surface-dark bg-navy-950" : "bg-ivory-100")}
    >
      <div className="container-site">
        <Skeleton className="h-4 w-40" />
        <Skeleton className="mt-6 h-14 w-full max-w-xl" />
        <Skeleton className="mt-14 h-96 w-full" />
      </div>
    </div>
  );
}

/**
 * Cinematic homepage. Every data-driven section renders real, published club
 * records or an honest empty state, never invented players, fixtures,
 * results or news. Sponsors appear only once the club has confirmed them.
 * The newsletter sign-up lives in the site footer, directly after the
 * closing call to action.
 */
export default function HomePage() {
  return (
    <>
      <HomeHero />
      <BrandIntro />
      <Pillars />
      <IdentitySection />
      <Suspense fallback={<SectionFallback tone="light" />}>
        <SquadSpotlight />
      </Suspense>
      <Suspense fallback={<SectionFallback tone="dark" />}>
        <MatchCentre />
      </Suspense>
      <Suspense fallback={<SectionFallback tone="light" />}>
        <LatestNews />
      </Suspense>
      <Pathway />
      <Community />
      <SponsorSpotlight />
      <RecruitmentCta />
    </>
  );
}
