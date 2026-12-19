import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { ClubPhoto } from "@/components/media/club-photo";
import { TextReveal } from "@/components/motion/text-reveal";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/config/site";

const heroFacts = [
  { label: "Founded", value: String(siteConfig.founded) },
  { label: "Home", value: `${siteConfig.location.venue}, ${siteConfig.location.region}` },
  { label: "Playing model", value: "4-3-3 (planned)" },
  { label: "Motto", value: siteConfig.motto },
] as const;

const marqueeWords = siteConfig.values.map((value) => value.title);

/** Values ticker; the track holds two identical halves so the -50% keyframe loops seamlessly. */
function ValuesMarquee() {
  const sequence = [...marqueeWords, ...marqueeWords, ...marqueeWords];
  return (
    <div aria-hidden="true" className="relative z-10 overflow-hidden border-t border-white/10 py-5 select-none">
      <div className="flex w-max animate-marquee motion-reduce:animate-none [--marquee-duration:60s]">
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 items-center">
            {sequence.map((word, index) => (
              <span
                key={`${copy}-${index}`}
                className="flex items-center font-athletic text-3xl font-bold tracking-[0.08em] text-transparent uppercase [-webkit-text-stroke:1px_rgb(255_255_255/0.28)] md:text-4xl"
              >
                <span className="px-8">{word}</span>
                <span className="size-1.5 rotate-45 bg-gold-400/70" />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function HomeHero() {
  return (
    <section
      aria-labelledby="home-hero-heading"
      className="surface-dark grain relative isolate flex min-h-svh flex-col overflow-hidden bg-navy-950 text-ivory-50"
    >
      <div className="absolute inset-0 -z-10">
        <ClubPhoto
          slug="squad-lineup"
          sizes="100vw"
          priority
          quality={85}
          className="animate-ken-burns opacity-60"
          focus="50% 35%"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950 via-navy-950/75 to-navy-950/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/30 to-navy-950/70" />
        <div className="absolute inset-0 bg-[radial-gradient(60%_50%_at_85%_20%,rgb(180_19_32/0.22),transparent_70%)]" />
      </div>

      <div className="relative z-10 container-wide flex flex-1 flex-col justify-end pt-[calc(var(--header-h)+4rem)] pb-12 md:pb-16">
        <p className="eyebrow flex animate-fade items-center gap-3 text-gold-300">
          <span aria-hidden className="rule-gold w-8" />
          {siteConfig.name} · Est. {siteConfig.founded}
        </p>

        <h1 id="home-hero-heading" className="mt-7 text-display-xl font-extrabold uppercase">
          <TextReveal
            immediate
            delay={0.15}
            lines={[{ text: "Built to rise." }, { text: "United to win.", className: "text-gold-300" }]}
          />
        </h1>

        <div className="mt-10 grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-7">
            <p className="max-w-2xl animate-fade text-lead text-navy-100 [animation-delay:550ms]">
              Developing confident footballers. Building stronger futures. Creating opportunities for the next
              generation of Ghanaian women in football.
            </p>
            <div className="mt-10 flex animate-fade flex-wrap gap-4 [animation-delay:750ms]">
              <Button asChild variant="gold" size="xl">
                <Link href="/club">
                  Discover our club
                  <ArrowRight
                    aria-hidden
                    className="transition-transform duration-300 group-hover/button:translate-x-1"
                  />
                </Link>
              </Button>
              <Button asChild variant="outline-light" size="xl">
                <Link href="/join">Join the Queens</Link>
              </Button>
            </div>
          </div>

          <dl className="grid animate-fade grid-cols-2 gap-x-8 gap-y-6 border-t border-white/15 pt-6 [animation-delay:950ms] lg:col-span-5">
            {heroFacts.map((fact) => (
              <div key={fact.label}>
                <dt className="eyebrow text-[0.65rem] text-gold-300/90">{fact.label}</dt>
                <dd className="mt-2 font-display text-sm font-semibold text-ivory-50">{fact.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <ValuesMarquee />
    </section>
  );
}
