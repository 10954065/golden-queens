import Link from "next/link";
import { ArrowUpRight, ShieldCheck } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { Parallax } from "@/components/motion/parallax";
import { Reveal } from "@/components/motion/reveal";

/** Physical preparation: progressive and responsible, for young female footballers. */
export function PhysicalPreparation() {
  return (
    <section aria-labelledby="physical-heading" className="overflow-hidden bg-ivory-100 py-section">
      <div className="container-site grid items-center gap-16 lg:grid-cols-12 lg:gap-12">
        <Reveal className="relative overflow-hidden rounded-[4px] lg:col-span-5">
          <Parallax className="aspect-[4/5]" strength={10}>
            <ClubPhoto slug="agility-hurdles" sizes="(min-width: 1024px) 40vw, 100vw" />
          </Parallax>
        </Reveal>

        <div className="lg:col-span-6 lg:col-start-7">
          <Reveal>
            <p className="eyebrow flex items-center gap-3 text-gold-700">
              <span aria-hidden className="rule-gold w-8" />
              Physical preparation
            </p>
            <h2 id="physical-heading" className="mt-5 text-display-md font-extrabold text-navy-950 uppercase">
              Progressive and <span className="text-crimson-600">responsible</span>
            </h2>
            <p className="mt-6 text-lead text-stone-600">
              Physical preparation is approached progressively and responsibly, with the needs and development of
              young female footballers in mind.
            </p>
          </Reveal>

          <Reveal delay={0.1} className="mt-10 flex gap-4 rounded-[4px] border border-navy-950/10 bg-white p-6">
            <ShieldCheck aria-hidden className="mt-0.5 size-6 shrink-0 text-gold-700" strokeWidth={1.6} />
            <p className="leading-relaxed text-stone-600">
              Players are introduced to the technical, physical, tactical and social elements of the game with
              attention to their age, experience and individual development, and welfare is treated as an essential
              part of every player&apos;s journey.
            </p>
          </Reveal>

          <Reveal delay={0.16}>
            <Link
              href="/academy"
              className="group mt-10 inline-flex items-center gap-2 font-display text-sm font-semibold tracking-[0.14em] text-navy-950 uppercase"
            >
              <span className="link-underline">How the academy develops players</span>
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
