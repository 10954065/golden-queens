import { Check, LockKeyhole } from "lucide-react";
import { PrivacyNotice } from "@/components/forms/privacy-notice";
import { PartnerTypes } from "@/components/partnerships/partner-types";
import { PartnershipCase } from "@/components/partnerships/partnership-case";
import { PartnershipOpportunities } from "@/components/partnerships/partnership-opportunities";
import { PartnershipPillars } from "@/components/partnerships/partnership-pillars";
import { PartnershipProcess } from "@/components/partnerships/partnership-process";
import { OnThisPage, type PageAnchor } from "@/components/sections/on-this-page";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { partnershipPrivacyNotice } from "@/content/enquiry-privacy";
import { partnershipChecklist } from "@/content/partnerships";
import { PartnershipForm } from "@/features/enquiries/components/partnership-form";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Partnerships",
  description:
    "Partner with Golden Queens Sporting Club to support girls' football, youth development, education and player welfare in Greater Accra, Ghana.",
  path: "/partnerships",
});

const anchors: readonly PageAnchor[] = [
  { id: "why", label: "Why partner" },
  { id: "impact", label: "What it supports" },
  { id: "who", label: "Who we work with" },
  { id: "opportunities", label: "Opportunities" },
  { id: "process", label: "How it works" },
  { id: "enquire", label: "Enquire" },
  { id: "privacy-notice", label: "Your information" },
];

/** The case for partnering with the club, the ways to do it, and the enquiry form. */
export default function PartnershipsPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Partnerships", path: "/partnerships" }])} />
      <PageHero
        eyebrow="Partnerships"
        title={["Partner with", "the Queens."]}
        photo="teammates"
        crumbs={[{ label: "Partnerships" }]}
        lead={
          <p>
            Golden Queens welcomes meaningful relationships with businesses, organisations, educational institutions,
            healthcare providers, football stakeholders and individuals who share a commitment to girls&apos;
            development and women&apos;s sport.
          </p>
        }
      >
        <OnThisPage anchors={anchors} />
      </PageHero>

      <PartnershipCase />
      <PartnershipPillars />
      <PartnerTypes />
      <PartnershipOpportunities />
      <PartnershipProcess />

      <section id="enquire" aria-labelledby="enquire-heading" className="bg-ivory-100 py-section">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="eyebrow text-gold-700">Partnership enquiry</p>
              <h2 id="enquire-heading" className="mt-5 text-display-sm font-extrabold text-navy-950 uppercase">
                Start the <span className="text-crimson-600">conversation</span>
              </h2>
              <p className="mt-5 leading-relaxed text-stone-600">
                Tell us a little about yourself and what you have in mind. There is no commitment at this stage.
              </p>

              <h3 className="mt-10 font-display text-sm font-bold tracking-[0.12em] text-navy-950 uppercase">
                Useful to have ready
              </h3>
              <ul className="mt-4 space-y-3">
                {partnershipChecklist.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-stone-600">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" strokeWidth={2.5} />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-10 flex gap-3 border-t border-navy-950/10 pt-6 text-sm leading-relaxed text-stone-600">
                <LockKeyhole aria-hidden className="mt-0.5 size-4 shrink-0 text-navy-900" />
                <span>
                  Enquiries are private to the club and are never published.{" "}
                  <a
                    href="#privacy-notice"
                    className="font-semibold text-navy-950 underline decoration-gold-500 underline-offset-4 hover:decoration-2"
                  >
                    How we use your information
                  </a>
                </span>
              </p>
            </div>
          </aside>

          <div className="min-w-0 lg:col-span-8">
            <PartnershipForm />
          </div>
        </div>
      </section>

      <PrivacyNotice sections={partnershipPrivacyNotice} covers="the partnership enquiry form on this page" />
    </>
  );
}
