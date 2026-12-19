import { ClubPhoto } from "@/components/media/club-photo";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { foundations } from "@/content/club";

/** "Our story" and "Why we exist", in the backstory's own words. */
export function ClubStory() {
  return (
    <>
      <section id="story" aria-labelledby="story-heading" className="bg-ivory-50 py-section">
        <div className="container-site grid gap-16 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-7">
            <Reveal>
              <p className="eyebrow flex items-center gap-3 text-gold-700">
                <span aria-hidden className="rule-gold w-8" />
                Our story · Est. {siteConfig.founded}
              </p>
              <h2 id="story-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
                Bigger than <span className="text-crimson-600">a team on the pitch</span>
              </h2>
            </Reveal>
            <Reveal
              delay={0.1}
              className="mt-10 max-w-2xl space-y-6 text-lg leading-relaxed text-stone-600"
            >
              <p className="first-letter:float-left first-letter:mt-1.5 first-letter:mr-3 first-letter:font-display first-letter:text-7xl first-letter:leading-[0.8] first-letter:font-extrabold first-letter:text-gold-600">
                Golden Queens Sporting Club (Golden Queens SC or GQ) was established in {siteConfig.founded} with a
                clear belief: girls deserve the opportunity, structure and support to grow into confident footballers
                and well-rounded young women. The club was founded to contribute to a stronger future for
                women&apos;s football in Ghana — one that begins with patient grassroots development and is built on
                education, discipline, care and opportunity.
              </p>
              <p>
                From the beginning, the ambition has been bigger than simply putting a team on the pitch. Golden
                Queens is being built as a developmental environment where girls can discover their potential, learn
                the game properly, develop healthy habits and understand that their ambitions matter.
              </p>
              <p>
                Football and education are central to the club&apos;s purpose, while player welfare and personal
                growth are treated as essential parts of the journey.
              </p>
            </Reveal>
          </div>

          <div className="relative lg:col-span-5">
            <Reveal className="relative aspect-[3/4] overflow-hidden rounded-[4px] shadow-[0_40px_80px_-40px_rgb(7_17_43/0.55)]">
              <ClubPhoto slug="portrait-joy" sizes="(min-width: 1024px) 36vw, 100vw" />
            </Reveal>
            <Reveal
              delay={0.15}
              className="absolute -bottom-8 -left-4 max-w-[16rem] rounded-[4px] bg-navy-950 p-6 text-ivory-50 shadow-[0_30px_60px_-30px_rgb(7_17_43/0.7)] sm:-left-8"
            >
              <p className="font-athletic text-5xl leading-none font-extrabold text-gold-300">{siteConfig.founded}</p>
              <p className="mt-3 text-sm leading-relaxed text-navy-100">
                Based at {siteConfig.location.venue}, {siteConfig.location.region}.
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section id="why" aria-labelledby="why-heading" className="bg-white py-section">
        <div className="container-site">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-4">
              <p className="eyebrow flex items-center gap-3 text-gold-700">
                <span aria-hidden className="rule-gold w-8" />
                Why we exist
              </p>
              <h2 id="why-heading" className="sr-only">
                Why we exist
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="lg:col-span-8">
              <p className="font-serif text-[clamp(1.9rem,1.3rem+2vw,3.1rem)] leading-[1.1] tracking-[-0.01em] text-navy-950">
                To contribute to a stronger future for women&apos;s football in Ghana — one that begins with{" "}
                <em className="text-crimson-600">patient grassroots development.</em>
              </p>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <p className="mt-16 text-sm font-medium text-stone-500">Built on</p>
            <ul className="mt-4 grid border-t border-navy-950/12 sm:grid-cols-2 lg:grid-cols-4">
              {foundations.map((word, index) => (
                <li
                  key={word}
                  className="flex items-baseline gap-4 border-b border-navy-950/12 py-6 sm:odd:border-r sm:odd:pr-6 sm:even:pl-6 lg:border-r lg:px-6 lg:first:pl-0 lg:last:border-r-0"
                >
                  <span aria-hidden className="font-athletic text-sm font-bold text-gold-700">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <span className="font-display text-2xl font-extrabold tracking-tight text-navy-950 uppercase">
                    {word}
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </div>
      </section>
    </>
  );
}
