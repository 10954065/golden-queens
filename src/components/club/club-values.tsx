import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { valueDetails } from "@/content/club";
import { valueIcons } from "./value-icons";

/** The four values, each with how it is lived at the club. */
export function ClubValues() {
  return (
    <section id="values" aria-labelledby="values-heading" className="bg-ivory-100 py-section">
      <div className="container-site grid gap-14 lg:grid-cols-12 lg:gap-12">
        <div className="lg:col-span-4">
          <Reveal className="lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
            <p className="eyebrow flex items-center gap-3 text-gold-700">
              <span aria-hidden className="rule-gold w-8" />
              Our values
            </p>
            <h2 id="values-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              What we <span className="text-gold-700">stand for</span>
            </h2>
            <p className="mt-6 text-lead text-stone-600">
              Four values shape every session, every decision and every player&apos;s journey at Golden Queens.
            </p>
          </Reveal>
        </div>

        <ol className="lg:col-span-8">
          {siteConfig.values.map((value, index) => {
            const Icon = valueIcons[value.key];
            return (
              <Reveal
                as="li"
                key={value.key}
                delay={index * 0.06}
                className="group grid gap-6 border-t border-navy-950/12 py-10 first:border-t-0 first:pt-0 sm:grid-cols-[5rem_1fr] lg:first:pt-2"
              >
                <div className="flex items-center gap-4 sm:flex-col sm:items-start">
                  <span
                    aria-hidden
                    className="font-athletic text-5xl leading-none font-extrabold text-transparent [-webkit-text-stroke:1px_var(--color-gold-600)]"
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="flex size-11 items-center justify-center rounded-full bg-navy-950 text-gold-300 transition-transform duration-500 ease-out-expo group-hover:-rotate-6">
                    <Icon aria-hidden className="size-5" strokeWidth={1.6} />
                  </span>
                </div>
                <div>
                  <h3 className="font-display text-3xl font-extrabold tracking-tight text-navy-950 uppercase">
                    {value.title}
                  </h3>
                  <p className="mt-3 text-lg font-medium text-navy-900">{value.statement}</p>
                  <p className="mt-4 max-w-2xl leading-relaxed text-stone-600">{valueDetails[value.key]}</p>
                </div>
              </Reveal>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
