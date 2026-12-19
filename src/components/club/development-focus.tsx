import Link from "next/link";
import { ArrowUpRight, Home } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";
import { developmentElements } from "@/content/club";

/** "A club built around development", from the backstory. */
export function DevelopmentFocus() {
  return (
    <section id="development" aria-labelledby="development-heading" className="overflow-hidden bg-white py-section">
      <div className="container-site grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="lg:order-2 lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold-700">
              <span aria-hidden className="rule-gold w-8" />
              Development
            </p>
            <h2 id="development-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              A club built around <span className="text-crimson-600">development</span>
            </h2>
            <p className="mt-6 text-lead text-stone-600">
              Golden Queens places particular emphasis on grassroots football and the development of young female
              players, including beginners.
            </p>
            <p className="mt-4 leading-relaxed text-stone-600">
              The approach is to establish strong foundations before progressing to more demanding levels of
              training and competition, introducing players to the game in a structured and progressive way, with
              attention to their age, experience and individual development.
            </p>
          </Reveal>

          <Reveal delay={0.08}>
            <p className="mt-10 text-sm font-medium text-stone-500">Four elements of the game</p>
            <ul className="mt-3 grid grid-cols-2 gap-px overflow-hidden rounded-[4px] bg-navy-950/10 sm:grid-cols-4">
              {developmentElements.map((element) => (
                <li
                  key={element}
                  className="bg-ivory-100 px-4 py-5 font-display text-base font-extrabold tracking-tight text-navy-950 uppercase"
                >
                  {element}
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.14} className="mt-10 flex gap-4 border-l-2 border-gold-500 pl-6">
            <Home aria-hidden className="mt-1 size-5 shrink-0 text-gold-700" strokeWidth={1.75} />
            <div>
              <h3 className="font-display text-lg font-bold text-navy-950 uppercase">More than a place to train</h3>
              <p className="mt-2 leading-relaxed text-stone-600">
                The club&apos;s base is {siteConfig.location.venue} in the {siteConfig.location.region} area.
                Alongside its football programme, Golden Queens has been working to create a supportive team
                environment, including accommodation and day-to-day care arrangements for players in its development
                programme. The objective is to build an environment in which young players feel safe, valued,
                supported and motivated to improve.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.18}>
            <Link
              href="/academy"
              className="group mt-10 inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
            >
              <span className="link-underline">Explore the academy</span>
              <ArrowUpRight
                aria-hidden
                className="size-4 text-gold-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </Reveal>
        </div>

        <div className="relative grid grid-cols-6 gap-3 lg:order-1 lg:col-span-6">
          <Reveal className="relative col-span-4 aspect-[3/4] overflow-hidden rounded-[4px]">
            <ClubPhoto slug="first-touch" sizes="(min-width: 1024px) 32vw, 66vw" />
          </Reveal>
          <div className="col-span-2 flex flex-col justify-end gap-3">
            <Reveal delay={0.1} className="relative aspect-[3/4] overflow-hidden rounded-[4px]">
              <Parallax className="aspect-[3/4]" strength={8}>
                <ClubPhoto slug="cone-drill-2" sizes="(min-width: 1024px) 16vw, 33vw" />
              </Parallax>
            </Reveal>
            <Reveal delay={0.16} className="relative aspect-square overflow-hidden rounded-[4px]">
              <ClubPhoto slug="warm-up" sizes="(min-width: 1024px) 16vw, 33vw" />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
