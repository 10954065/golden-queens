import type { NoticeSection } from "@/content/academy";

interface PrivacyNoticeProps {
  sections: readonly NoticeSection[];
  /** Which form the notice covers, such as "the player application form on this page". */
  covers: string;
}

/** How a public form's information is used. Forms on the page link here as #privacy-notice. */
export function PrivacyNotice({ sections, covers }: PrivacyNoticeProps) {
  return (
    <section id="privacy-notice" aria-labelledby="privacy-notice-heading" className="border-t border-navy-950/10 bg-white py-section-sm">
      <div className="container-site grid gap-12 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <p className="eyebrow text-gold-700">Your information</p>
          <h2 id="privacy-notice-heading" className="mt-5 text-display-sm font-extrabold text-navy-950 uppercase">
            How we use your information
          </h2>
          <p className="mt-5 leading-relaxed text-stone-600">This notice covers {covers}.</p>
        </div>
        <div className="grid gap-x-12 gap-y-10 sm:grid-cols-2 lg:col-span-8">
          {sections.map((section) => (
            <div key={section.title}>
              <h3 className="font-display text-base font-bold tracking-tight text-navy-950 uppercase">{section.title}</h3>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mt-3 leading-relaxed text-stone-600">
                  {paragraph}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
