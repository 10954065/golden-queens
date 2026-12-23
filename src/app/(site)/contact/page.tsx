import { Check, LockKeyhole } from "lucide-react";
import { ContactReach } from "@/components/contact/contact-reach";
import { ContactRoutes } from "@/components/contact/contact-routes";
import { PrivacyNotice } from "@/components/forms/privacy-notice";
import { OnThisPage, type PageAnchor } from "@/components/sections/on-this-page";
import { PageHero } from "@/components/sections/page-hero";
import { JsonLd } from "@/components/seo/json-ld";
import { contactFormNotes } from "@/content/contact";
import { contactPrivacyNotice } from "@/content/enquiry-privacy";
import { ContactForm } from "@/features/enquiries/components/contact-form";
import { breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact",
  description:
    "Contact Golden Queens Sporting Club at Tuba Astro Turf, Greater Accra: general questions, joining the club, partnerships, media and press.",
  path: "/contact",
});

const anchors: readonly PageAnchor[] = [
  { id: "help", label: "How can we help" },
  { id: "reach", label: "Contact details" },
  { id: "find-us", label: "Find us" },
  { id: "contact-form", label: "Send a message" },
  { id: "privacy-notice", label: "Your information" },
];

/** Where to send each kind of enquiry, the club's details and ground, and the contact form. */
export default function ContactPage() {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd([{ name: "Contact", path: "/contact" }])} />
      <PageHero
        eyebrow="Contact"
        title={["Get in", "touch."]}
        photo="portrait-laugh"
        crumbs={[{ label: "Contact" }]}
        lead={
          <p>
            Questions about the club, joining, partnerships or media: start here, and your message will reach the
            Golden Queens team.
          </p>
        }
      >
        <OnThisPage anchors={anchors} />
      </PageHero>

      <ContactRoutes />
      <ContactReach />

      <section id="contact-form" aria-labelledby="contact-form-heading" className="bg-ivory-100 py-section">
        <div className="container-site grid gap-12 lg:grid-cols-12 lg:gap-12">
          <aside className="lg:col-span-4">
            <div className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              <p className="eyebrow text-gold-700">Send a message</p>
              <h2 id="contact-form-heading" className="mt-5 text-display-sm font-extrabold text-navy-950 uppercase">
                Write to the <span className="text-crimson-600">club</span>
              </h2>
              <p className="mt-5 leading-relaxed text-stone-600">
                For questions that do not need one of the club&apos;s other forms. Questions marked optional can be
                left blank.
              </p>

              <h3 className="mt-10 font-display text-sm font-bold tracking-[0.12em] text-navy-950 uppercase">
                Good to know
              </h3>
              <ul className="mt-4 space-y-3">
                {contactFormNotes.map((note) => (
                  <li key={note} className="flex gap-3 leading-relaxed text-stone-600">
                    <Check aria-hidden className="mt-1 size-4 shrink-0 text-gold-700" strokeWidth={2.5} />
                    {note}
                  </li>
                ))}
              </ul>

              <p className="mt-10 flex gap-3 border-t border-navy-950/10 pt-6 text-sm leading-relaxed text-stone-600">
                <LockKeyhole aria-hidden className="mt-0.5 size-4 shrink-0 text-navy-900" />
                <span>
                  Messages are private to the club and are never published.{" "}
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
            {/* Reads ?topic= itself (/contact?topic=media), in the browser. */}
            <ContactForm />
          </div>
        </div>
      </section>

      <PrivacyNotice sections={contactPrivacyNotice} covers="the contact form on this page" />
    </>
  );
}
