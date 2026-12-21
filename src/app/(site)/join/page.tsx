import { Check, LockKeyhole } from "lucide-react";
import { ApplicantPrivacyNotice } from "@/components/academy/applicant-privacy-notice";
import { ApplicationSteps } from "@/components/academy/application-steps";
import { OnThisPage, type PageAnchor } from "@/components/sections/on-this-page";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { applicationChecklist } from "@/content/academy";
import { ApplicationForm } from "@/features/recruitment/components/application-form";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Join the Queens",
  description:
    "Apply to join the Golden Queens development programme. Beginners are welcome, and players under 18 apply with a parent or guardian.",
  path: "/join",
});

const anchors: readonly PageAnchor[] = [
  { id: "how-it-works", label: "How it works" },
  { id: "apply", label: "Apply" },
  { id: "privacy-notice", label: "Your information" },
];

/** Player applications: how they work, the form, and how the information is used. */
export default function JoinPage() {
  return (
    <>
      <JsonLd
        data={breadcrumbJsonLd([
          { name: "Academy", path: "/academy" },
          { name: "Join the Queens", path: "/join" },
        ])}
      />
      <PageHero
        eyebrow="Join the Queens"
        title={["Come and", "play with us."]}
        photo="portrait-seated"
        crumbs={[{ label: "Academy", href: "/academy" }, { label: "Join the Queens" }]}
        lead={
          <p>
            Golden Queens welcomes girls who want to learn the game, grow in confidence and be part of a supportive
            team. Beginners are welcome.
          </p>
        }
      >
        <OnThisPage anchors={anchors} />
      </PageHero>

      <ApplicationSteps />

      <section id="apply" aria-labelledby="apply-heading" className="bg-ivory-100 py-section">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="eyebrow text-gold-700">Player application</p>
              <h2 id="apply-heading" className="mt-5 text-display-sm font-extrabold text-navy-950 uppercase">
                Apply to <span className="text-crimson-600">join</span>
              </h2>
              <p className="mt-5 leading-relaxed text-stone-600">
                One form per player. Questions marked optional can be left blank.
              </p>

              <h3 className="mt-10 font-display text-sm font-bold tracking-[0.12em] text-navy-950 uppercase">
                Before you start
              </h3>
              <ul className="mt-4 space-y-3">
                {applicationChecklist.map((item) => (
                  <li key={item} className="flex gap-3 leading-relaxed text-stone-600">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" strokeWidth={2.5} />
                    {item}
                  </li>
                ))}
              </ul>

              <p className="mt-10 flex gap-3 border-t border-navy-950/10 pt-6 text-sm leading-relaxed text-stone-600">
                <LockKeyhole aria-hidden className="mt-0.5 size-4 shrink-0 text-navy-900" />
                <span>
                  Your answers are private to the club.{" "}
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
            <ApplicationForm />
          </div>
        </div>
      </section>

      <ApplicantPrivacyNotice />
    </>
  );
}
