import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";
import { siteConfig } from "@/config/site";

/** Editorial introduction drawn from the club's official story. */
export function BrandIntro() {
  return (
    <section aria-labelledby="brand-intro-heading" className="relative overflow-hidden bg-ivory-50 py-section">
      <div className="container-site grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
        <div className="relative lg:col-span-5">
          {/* Shown uncropped at its native 3:4 so the player's head and the ball both stay in frame. */}
          <Reveal className="relative ml-auto aspect-[3/4] w-[80%] overflow-hidden rounded-[4px] shadow-[0_40px_80px_-40px_rgb(7_17_43/0.55)]">
            <ClubPhoto slug="ball-mastery" sizes="(min-width: 1024px) 33vw, 80vw" />
          </Reveal>
          <Reveal
            delay={0.15}
            className="absolute left-0 -bottom-10 w-[46%] overflow-hidden rounded-[4px] border-[6px] border-ivory-50 shadow-[0_30px_60px_-30px_rgb(7_17_43/0.6)]"
          >
            <Parallax className="aspect-[3/4]" strength={10}>
              <ClubPhoto slug="portrait-smile" sizes="(min-width: 1024px) 20vw, 46vw" />
            </Parallax>
          </Reveal>
          <span
            aria-hidden
            className="absolute top-0 left-0 rotate-180 font-athletic text-[clamp(3rem,6vw,5.5rem)] leading-[0.8] font-extrabold tracking-[0.04em] text-transparent [-webkit-text-stroke:1.5px_var(--color-gold-500)] [writing-mode:vertical-rl]"
          >
            {siteConfig.founded}
          </span>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold-700">
              <span aria-hidden className="rule-gold w-8" />
              Our story · Est. {siteConfig.founded}
            </p>
            <h2 id="brand-intro-heading" className="sr-only">
              Our story
            </h2>
            <p className="mt-8 font-serif text-[clamp(2rem,1.4rem+2.2vw,3.4rem)] leading-[1.08] tracking-[-0.01em] text-navy-950">
              Girls deserve the <em className="text-crimson-600">opportunity, structure and support</em> to grow
              into confident footballers and well-rounded young women.
            </p>
          </Reveal>
          <Reveal delay={0.1} className="mt-10 grid gap-6 text-base leading-relaxed text-stone-600 md:grid-cols-2">
            <p>
              Golden Queens Sporting Club was established in {siteConfig.founded} to contribute to a stronger future
              for women&apos;s football in Ghana — one that begins with patient grassroots development and is built
              on education, discipline, care and opportunity.
            </p>
            <p>
              The ambition is bigger than putting a team on the pitch. The club is being built as a developmental
              environment where girls can discover their potential, learn the game properly, develop healthy habits
              and understand that their ambitions matter.
            </p>
          </Reveal>
          <Reveal delay={0.2}>
            <Link
              href="/club"
              className="group mt-10 inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
            >
              <span className="link-underline">Read our story</span>
              <ArrowUpRight
                aria-hidden
                className="size-4 text-gold-700 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
              />
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
