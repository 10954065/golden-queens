import { Target } from "lucide-react";
import { cn } from "cn";
import { CrownMark } from "@/components/brand/crown-mark";
import { Reveal } from "@/components/motion/reveal";
import { SectionHeading } from "@/components/sections/section-heading";
import { ambitions, ambitionsPrinciple } from "@/content/club";

/** Long-term ambitions. Each one is labelled as a goal, never as an achievement. */
export function ClubAmbitions() {
  return (
    <section
      id="ambitions"
      aria-labelledby="ambitions-heading"
      className="surface-dark relative isolate overflow-hidden bg-crimson-900 py-section text-ivory-50"
    >
      <div
        aria-hidden
        className="absolute inset-0 -z-10 bg-[radial-gradient(70%_80%_at_100%_0%,rgb(180_19_32/0.45),transparent_65%),radial-gradient(60%_70%_at_0%_100%,rgb(4_10_28/0.7),transparent_70%)]"
      />
      <CrownMark className="pointer-events-none absolute -right-20 -bottom-30 -z-10 w-[38rem] text-white/[0.04]" />

      <div className="container-site">
        <SectionHeading
          id="ambitions-heading"
          eyebrow="Our ambitions"
          title={
            <>
              What the club is <span className="text-gold-300">working towards</span>
            </>
          }
          lead="The long-term vision is to become a respected women's football institution in Ghana. These are the goals the club is working towards, not achievements."
        />

        <ul className="mt-16 grid gap-4 md:grid-cols-2 lg:grid-cols-6">
          {ambitions.map((ambition, index) => (
            <Reveal
              as="li"
              key={ambition.title}
              delay={index * 0.06}
              className={cn(
                "flex flex-col rounded-[4px] border border-white/12 bg-white/[0.04] p-7 backdrop-blur-sm",
                index < 2 ? "lg:col-span-3" : "lg:col-span-2",
                index === 0 && "md:col-span-2 lg:col-span-3",
              )}
            >
              <div className="flex items-center justify-between gap-4">
                <span aria-hidden className="font-display text-4xl leading-none font-extrabold text-gold-300/80">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-gold-300/50 px-2.5 py-0.5 font-display text-[0.62rem] font-bold tracking-[0.14em] text-gold-200 uppercase">
                  <Target aria-hidden className="size-3" />
                  Ambition
                </span>
              </div>
              <h3 className="mt-8 font-display text-2xl font-extrabold tracking-tight uppercase">{ambition.title}</h3>
              <p className="mt-3 leading-relaxed text-crimson-100/85">{ambition.body}</p>
            </Reveal>
          ))}
        </ul>

        <Reveal className="mt-16 max-w-3xl border-l-2 border-gold-400 pl-6">
          <p className="font-display text-2xl leading-snug font-medium tracking-tight text-ivory-50 md:text-3xl">{ambitionsPrinciple}</p>
        </Reveal>
      </div>
    </section>
  );
}
